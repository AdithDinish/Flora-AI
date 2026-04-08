
import { GoogleGenAI, Type } from "@google/genai";
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';
import { PlantResult, GrowthAnalysis, PlantHealthDiagnosis, GrowthEntry } from "../types";

// Check if we should use Firebase Functions (production) or direct API (development)
const USE_FIREBASE = import.meta.env.VITE_USE_FIREBASE === 'true';

// Direct Gemini API call (for development)
const identifyPlantDirect = async (base64Image: string): Promise<PlantResult> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY });
  
  const mimeType = base64Image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
  const data = base64Image.split(',')[1] || base64Image;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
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
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          plantName: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          description: { type: Type.STRING },
          careInstructions: {
            type: Type.OBJECT,
            properties: {
              water: { type: Type.STRING },
              light: { type: Type.STRING },
              soil: { type: Type.STRING },
              temperature: { type: Type.STRING },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["water", "light", "soil", "temperature", "tips"]
          },
          commonProblems: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          identificationCertainty: { type: Type.NUMBER }
        },
        required: ["plantName", "scientificName", "description", "careInstructions", "commonProblems", "identificationCertainty"]
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response text from Gemini API.");
  
  // Clean potential markdown code blocks returned by the model
  const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  try {
    return JSON.parse(cleanJson) as PlantResult;
  } catch (e) {
    console.error("Failed to parse AI response as JSON:", text);
    throw new Error("Invalid response format from AI.");
  }
};

// Firebase Cloud Function call (for production)
const identifyPlantCloud = async (base64Image: string): Promise<PlantResult> => {
  const identifyPlantFn = httpsCallable<{ imageBase64: string }, PlantResult>(functions, 'identifyPlant');
  const result = await identifyPlantFn({ imageBase64: base64Image });
  return result.data;
};

// Export the appropriate function based on environment
export const identifyPlant = async (base64Image: string): Promise<PlantResult> => {
  if (USE_FIREBASE) {
    return identifyPlantCloud(base64Image);
  }
  return identifyPlantDirect(base64Image);
};

// Direct chat response (for development)
const getChatResponseDirect = async (history: {role: string, content: string}[], message: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY });
  
  // Build conversation context
  const conversationHistory = history
    .filter(h => h.content && h.content.trim())
    .map(h => `${h.role === 'user' ? 'User' : 'Flora'}: ${h.content}`)
    .join('\n');

  const prompt = `You are Flora, a friendly gardening and botany expert. Help users with plant care. Keep responses concise.

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ''}User: ${message}

Respond as Flora:`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Chat API error:", error);
    throw error;
  }
};

// Firebase Cloud Function chat (for production)
const getChatResponseCloud = async (history: {role: string, content: string}[], message: string): Promise<string> => {
  const chatFn = httpsCallable<{ history: {role: string, content: string}[], message: string }, { response: string }>(functions, 'chat');
  const result = await chatFn({ history, message });
  return result.data.response;
};

// Export the appropriate function based on environment
export const getChatResponse = async (history: {role: string, content: string}[], message: string): Promise<string> => {
  if (USE_FIREBASE) {
    return getChatResponseCloud(history, message);
  }
  return getChatResponseDirect(history, message);
};

// ============= PLANT GROWTH TRACKING ANALYSIS =============

// Analyze a single growth entry photo
export const analyzeGrowthEntry = async (
  base64Image: string, 
  plantName: string,
  growthStage: string,
  previousEntry?: GrowthEntry
): Promise<GrowthAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY });
  
  const mimeType = base64Image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
  const data = base64Image.split(',')[1] || base64Image;

  const previousContext = previousEntry 
    ? `Previous analysis from ${new Date(previousEntry.date).toLocaleDateString()}: Health score was ${previousEntry.analysis.healthScore}/100. Previous issues: ${previousEntry.analysis.issues.map(i => i.type).join(', ') || 'None'}. Previous notes: "${previousEntry.notes}"`
    : 'This is the first entry for this plant.';

  const prompt = `Analyze this ${plantName} plant photo for growth tracking. Current growth stage: ${growthStage}.

${previousContext}

Provide a detailed growth analysis. Evaluate:
1. Overall health (0-100 score)
2. Growth progress observations
3. Any visible changes (positive or negative)
4. Identify any issues (overwatering, underwatering, light issues, pests, diseases, etc.)
5. Specific recommendations for improvement

Return JSON with the analysis.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: prompt }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          healthScore: { type: Type.NUMBER },
          healthStatus: { 
            type: Type.STRING,
            enum: ['thriving', 'healthy', 'needs-attention', 'struggling', 'critical']
          },
          growthProgress: { type: Type.STRING },
          changes: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { 
                  type: Type.STRING,
                  enum: ['overwatering', 'underwatering', 'light-issue', 'nutrient-deficiency', 'pest', 'disease', 'environmental', 'other']
                },
                severity: { 
                  type: Type.STRING,
                  enum: ['mild', 'moderate', 'severe']
                },
                description: { type: Type.STRING },
                solution: { type: Type.STRING }
              },
              required: ['type', 'severity', 'description', 'solution']
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          comparisonToPrevious: { type: Type.STRING }
        },
        required: ['healthScore', 'healthStatus', 'growthProgress', 'changes', 'issues', 'recommendations']
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI.");
  
  const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleanJson) as GrowthAnalysis;
};

// Diagnose plant health issues from a photo (for struggling plants)
export const diagnosePlantHealth = async (base64Image: string, symptoms?: string): Promise<PlantHealthDiagnosis> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY });
  
  const mimeType = base64Image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
  const data = base64Image.split(',')[1] || base64Image;

  const symptomContext = symptoms ? `User reported symptoms: ${symptoms}` : '';

  const prompt = `Analyze this plant photo to diagnose health issues. The plant appears to be struggling or unhealthy.

${symptomContext}

Identify:
1. All visible health issues (yellowing leaves, wilting, brown spots, pest damage, root rot signs, etc.)
2. The severity and likely causes
3. Urgent actions needed immediately
4. A care routine to help recovery
5. How long recovery might take
6. Prevention tips for the future

Be specific and actionable. This plant needs help!`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: prompt }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallHealth: { 
            type: Type.STRING,
            enum: ['healthy', 'mild-issues', 'needs-care', 'critical']
          },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { 
                  type: Type.STRING,
                  enum: ['overwatering', 'underwatering', 'light-issue', 'nutrient-deficiency', 'pest', 'disease', 'environmental', 'other']
                },
                severity: { 
                  type: Type.STRING,
                  enum: ['mild', 'moderate', 'severe']
                },
                description: { type: Type.STRING },
                solution: { type: Type.STRING }
              },
              required: ['type', 'severity', 'description', 'solution']
            }
          },
          urgentActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          careRoutine: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          recoveryTimeline: { type: Type.STRING },
          preventionTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ['overallHealth', 'issues', 'urgentActions', 'careRoutine', 'recoveryTimeline', 'preventionTips']
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI.");
  
  const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleanJson) as PlantHealthDiagnosis;
};

// Quick plant identification for tracking (returns just name and scientific name)
export const quickIdentifyPlant = async (base64Image: string): Promise<{name: string, scientificName: string, growthStage: string}> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY });
  
  const mimeType = base64Image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
  const data = base64Image.split(',')[1] || base64Image;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: "Identify this plant. Return only the common name, scientific name, and current growth stage." }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          growthStage: { 
            type: Type.STRING,
            enum: ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature', 'dormant']
          }
        },
        required: ['name', 'scientificName', 'growthStage']
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI.");
  
  const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleanJson);
};
