"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserPlants = exports.savePlantScan = exports.chat = exports.identifyPlant = void 0;
const https_1 = require("firebase-functions/v2/https");
const admin = __importStar(require("firebase-admin"));
const genai_1 = require("@google/genai");
const params_1 = require("firebase-functions/params");
// Initialize Firebase Admin
admin.initializeApp();
// Define secret for API key
const geminiApiKey = (0, params_1.defineSecret)("GEMINI_API_KEY");
// Plant identification response schema
const plantSchema = {
    type: "object",
    properties: {
        plantName: { type: "string" },
        scientificName: { type: "string" },
        description: { type: "string" },
        careInstructions: {
            type: "object",
            properties: {
                water: { type: "string" },
                light: { type: "string" },
                soil: { type: "string" },
                temperature: { type: "string" },
                tips: {
                    type: "array",
                    items: { type: "string" }
                }
            },
            required: ["water", "light", "soil", "temperature", "tips"]
        },
        commonProblems: {
            type: "array",
            items: { type: "string" }
        },
        identificationCertainty: { type: "number" }
    },
    required: ["plantName", "scientificName", "description", "careInstructions", "commonProblems", "identificationCertainty"]
};
/**
 * Identify a plant from an image
 */
exports.identifyPlant = (0, https_1.onCall)({ secrets: [geminiApiKey], cors: true }, async (request) => {
    const { imageBase64 } = request.data;
    if (!imageBase64) {
        throw new https_1.HttpsError("invalid-argument", "Image is required");
    }
    try {
        const ai = new genai_1.GoogleGenAI({ apiKey: geminiApiKey.value() });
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
            throw new https_1.HttpsError("internal", "No response from AI");
        }
        const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanJson);
    }
    catch (error) {
        console.error("Plant identification error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new https_1.HttpsError("internal", `Failed to identify plant: ${errorMessage}`);
    }
});
/**
 * Chat with Flora AI assistant
 */
exports.chat = (0, https_1.onCall)({ secrets: [geminiApiKey], cors: true }, async (request) => {
    const { history, message } = request.data;
    if (!message) {
        throw new https_1.HttpsError("invalid-argument", "Message is required");
    }
    try {
        const ai = new genai_1.GoogleGenAI({ apiKey: geminiApiKey.value() });
        // Build conversation context
        const conversationHistory = (history || [])
            .filter((h) => h.content && h.content.trim())
            .map((h) => `${h.role === "user" ? "User" : "Flora"}: ${h.content}`)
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
    }
    catch (error) {
        console.error("Chat error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new https_1.HttpsError("internal", `Chat failed: ${errorMessage}`);
    }
});
/**
 * Save a plant scan result to Firestore
 */
exports.savePlantScan = (0, https_1.onCall)(async (request) => {
    // Require authentication
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Must be logged in to save scans");
    }
    const { plantData, imageUrl } = request.data;
    if (!plantData) {
        throw new https_1.HttpsError("invalid-argument", "Plant data is required");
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
    }
    catch (error) {
        console.error("Save scan error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new https_1.HttpsError("internal", `Failed to save scan: ${errorMessage}`);
    }
});
/**
 * Get user's saved plants
 */
exports.getUserPlants = (0, https_1.onCall)(async (request) => {
    // Require authentication
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Must be logged in to get plants");
    }
    try {
        const db = admin.firestore();
        const snapshot = await db.collection("users").doc(request.auth.uid)
            .collection("plants")
            .orderBy("scannedAt", "desc")
            .limit(50)
            .get();
        const plants = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
        }));
        return { plants };
    }
    catch (error) {
        console.error("Get plants error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new https_1.HttpsError("internal", `Failed to get plants: ${errorMessage}`);
    }
});
//# sourceMappingURL=index.js.map