import { GoogleGenAI, Type } from "@google/genai";
import { AIEventSuggestion } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateEventIdeas = async (
  groupType: string,
  context: string
): Promise<AIEventSuggestion[]> => {
  if (!apiKey) {
    console.warn("API Key is missing. Returning mock data.");
    return [
      { title: "Dîner au restaurant", description: "Un repas convivial.", locationIdea: "Centre ville" },
      { title: "Soirée jeux", description: "Jeux de société à la maison.", locationIdea: "Chez quelqu'un" }
    ];
  }

  try {
    const model = "gemini-2.5-flash";
    const prompt = `Je suis dans un groupe de type "${groupType}".
    Contexte ou envie du moment : "${context}".
    Suggère-moi 3 idées d'événements ou d'activités précises et sympas à faire ensemble.
    Réponds uniquement au format JSON.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Titre court de l'événement" },
              description: { type: Type.STRING, description: "Description attrayante en une phrase" },
              locationIdea: { type: Type.STRING, description: "Type de lieu suggéré" }
            },
            required: ["title", "description", "locationIdea"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIEventSuggestion[];
    }
    return [];
  } catch (error) {
    console.error("Error generating event ideas:", error);
    return [];
  }
};