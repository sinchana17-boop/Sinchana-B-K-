import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function detectRiskZone(location: { lat: number; lng: number }, time: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the safety risk for a woman at coordinates (${location.lat}, ${location.lng}) at ${time}. 
      Consider general urban safety patterns, lighting (based on time), and proximity to public services. 
      Provide a safety score from 0-100 (100 being safest) and a short warning message if the score is below 70.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safetyScore: { type: Type.NUMBER },
            warningMessage: { type: Type.STRING },
            riskLevel: { type: Type.STRING, description: "Low, Medium, High" },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["safetyScore", "riskLevel"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Risk detection error:", error);
    return { safetyScore: 85, riskLevel: "Low", warningMessage: "" };
  }
}
