
import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, WordDetails } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchNewWord = async (difficulty: Difficulty, excludeWords: string[] = []): Promise<WordDetails> => {
  const diffMap = {
    [Difficulty.EASY]: "a common but evocative English word (3-4 letters). Examples: 'glow', 'apex', 'rift', 'zeal', 'onyx', 'vibe', 'flux'.",
    [Difficulty.MEDIUM]: "a challenging English word (5-6 letters). Examples: 'ethos', 'quiver', 'abyss', 'cipher', 'mystic', 'vortex', 'phased'.",
    [Difficulty.HARD]: "a sophisticated English word (7-8 letters). Examples: 'ethereal', 'paradigm', 'oblivion', 'quintet', 'spectral', 'arcane', 'zenithal'."
  };

  const randomSeed = Math.floor(Math.random() * 1000000);
  const exclusionList = excludeWords.length > 0 
    ? `\n\nNEVER USE THESE WORDS: ${excludeWords.slice(-50).join(', ')}.`
    : "";

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Seed: ${randomSeed}. Lexicographer Mode: Fast & Diverse.
    Generate ONE unique ${diffMap[difficulty]} word. Avoid common overused words. Explore nature, science, philosophy, and archaic terms.${exclusionList}
    
    Format: JSON
    - word: uppercase string
    - hint: max 8 words, thematic
    - definition: concise but deep
    - nounExample: sentence
    - pronounExample: sentence using 'They' or 'It'
    - adjectiveExample: sentence`,
    config: {
      temperature: 1,
      thinkingConfig: { thinkingBudget: 0 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          hint: { type: Type.STRING },
          definition: { type: Type.STRING },
          nounExample: { type: Type.STRING },
          pronounExample: { type: Type.STRING },
          adjectiveExample: { type: Type.STRING }
        },
        required: ["word", "hint", "definition", "nounExample", "pronounExample", "adjectiveExample"]
      }
    }
  });

  const data = JSON.parse(response.text.trim());
  return {
    ...data,
    word: data.word.toUpperCase().replace(/[^A-Z]/g, '').trim()
  };
};
