import { onCall, HttpsError, CallableRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { GoogleGenAI } from "@google/genai";
import { defineSecret } from "firebase-functions/params";

// Initialize Firebase Admin
admin.initializeApp();

// Define secret for API key
const geminiApiKey = defineSecret("GEMINI_API_KEY");

// Types
interface PlantIdentifyRequest {
  imageBase64: string;
}

interface ChatRequest {
  history: { role: string; content: string }[];
  message: string;
}

interface SavePlantRequest {
  plantData: Record<string, unknown>;
  imageUrl?: string;
}

// Plant identification response schema
const plantSchema = {
  type: "object" as const,
  properties: {
    plantName: { type: "string" as const },
    scientificName: { type: "string" as const },
    description: { type: "string" as const },
    careInstructions: {
      type: "object" as const,
      properties: {
        water: { type: "string" as const },
        light: { type: "string" as const },
        soil: { type: "string" as const },
        temperature: { type: "string" as const },
        tips: {
          type: "array" as const,
          items: { type: "string" as const }
        }
      },
      required: ["water", "light", "soil", "temperature", "tips"]
    },
    commonProblems: {
      type: "array" as const,
      items: { type: "string" as const }
    },
    identificationCertainty: { type: "number" as const }
  },
  required: ["plantName", "scientificName", "description", "careInstructions", "commonProblems", "identificationCertainty"]
};

/**
 * Identify a plant from an image
 */
export const identifyPlant = onCall(
  { secrets: [geminiApiKey], cors: true },
  async (request: CallableRequest<PlantIdentifyRequest>) => {
    const { imageBase64 } = request.data;
    
    if (!imageBase64) {
      throw new HttpsError("invalid-argument", "Image is required");
    }

    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });

      // Extract base64 data
      const mimeType = imageBase64.match(/data:(.*?);base64/)?.[1] || "image/jpeg";
      const data = imageBase64.split(",")[1] || imageBase64;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data,
              },
            },
            {
              text: "Identify this plant and provide detailed care instructions. Return the response in JSON format. Ensure identificationCertainty is a number between 0 and 1.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: plantSchema
        },
      });

      const text = response.text;
      if (!text) {
        throw new HttpsError("internal", "No response from AI");
      }

      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    } catch (error: unknown) {
      console.error("Plant identification error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      throw new HttpsError("internal", `Failed to identify plant: ${errorMessage}`);
    }
  }
);

/**
 * Chat with Flora AI assistant
 */
export const chat = onCall(
  { secrets: [geminiApiKey], cors: true },
  async (request: CallableRequest<ChatRequest>) => {
    const { history, message } = request.data;
    
    if (!message) {
      throw new HttpsError("invalid-argument", "Message is required");
    }

    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });

      // Build conversation context
      const conversationHistory = (history || [])
        .filter((h: { content: string }) => h.content && h.content.trim())
        .map((h: { role: string; content: string }) => 
          `${h.role === "user" ? "User" : "Flora"}: ${h.content}`
        )
        .join("\n");

      const prompt = `You are Flora, a friendly gardening and botany expert. Help users with plant care. Keep responses concise.

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ""}User: ${message}

Respond as Flora:`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      return {
        response: response.text || "I'm sorry, I couldn't generate a response."
      };
    } catch (error: unknown) {
      console.error("Chat error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      throw new HttpsError("internal", `Chat failed: ${errorMessage}`);
    }
  }
);

/**
 * Save a plant scan result to Firestore
 */
export const savePlantScan = onCall(async (request: CallableRequest<SavePlantRequest>) => {
  // Require authentication
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be logged in to save scans");
  }

  const { plantData, imageUrl } = request.data;
  
  if (!plantData) {
    throw new HttpsError("invalid-argument", "Plant data is required");
  }

  try {
    const db = admin.firestore();
    const docRef = await db.collection("users").doc(request.auth.uid)
      .collection("plants").add({
        ...plantData,
        imageUrl: imageUrl || null,
        scannedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

    return { id: docRef.id, success: true };
  } catch (error: unknown) {
    console.error("Save scan error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    throw new HttpsError("internal", `Failed to save scan: ${errorMessage}`);
  }
});

/**
 * Get user's saved plants
 */
export const getUserPlants = onCall(async (request: CallableRequest<void>) => {
  // Require authentication
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be logged in to get plants");
  }

  try {
    const db = admin.firestore();
    const snapshot = await db.collection("users").doc(request.auth.uid)
      .collection("plants")
      .orderBy("scannedAt", "desc")
      .limit(50)
      .get();

    const plants = snapshot.docs.map((doc: admin.firestore.QueryDocumentSnapshot) => ({
      id: doc.id,
      ...doc.data()
    }));

    return { plants };
  } catch (error: unknown) {
    console.error("Get plants error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    throw new HttpsError("internal", `Failed to get plants: ${errorMessage}`);
  }
});
