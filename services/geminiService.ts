
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMeditativePrompt = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Give me a short, single-sentence meditative drawing prompt. Focus on nature, flow, or inner peace. Keep it under 15 words.',
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "Draw the rhythm of your breath.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Let the silence guide your hand.";
  }
};
