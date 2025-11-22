import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

// Initialize blindly from environment variable as per strict instructions.
// In a real Vercel deployment, define REACT_APP_GEMINI_API_KEY or use server-side proxies.
// For this strict template, we assume process.env.API_KEY is available.
try {
  if (process.env.API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
} catch (error) {
  console.warn("Gemini API Key not found in environment. AI features will be disabled.");
}

export const generateTattooConcept = async (userDescription: string, style: string): Promise<string> => {
  if (!ai) {
    return "AI Consultation is unavailable. Please configure the API Key in the environment.";
  }

  try {
    const prompt = `
      You are a world-class tattoo artist and designer. 
      A client wants a consultation for a new tattoo.
      
      Client's idea: "${userDescription}"
      Preferred Style: "${style}"

      Please provide a creative, artistic description of how you would design this tattoo. 
      Focus on composition, placement suggestions, and symbolic elements. 
      Keep the tone professional, artistic, and inspiring. 
      Limit the response to roughly 100-150 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate a concept at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while communicating with the creative muse.";
  }
};