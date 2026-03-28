
import { GoogleGenAI, Chat, GenerateContentResponse, Modality, Type } from "@google/genai";
import { AppRole, ChildAgeGroup, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL = 'gemini-3-flash-preview';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';
const IMAGE_MODEL = 'gemini-2.5-flash-image';

/**
 * Game Zone: Generate high-quality assets for the Magical Terrarium
 */
export const generateGameAsset = async (type: 'background' | 'creature', theme: string) => {
  const prompt = type === 'background' 
    ? `A breathtaking, high-quality 4K magical terrarium environment. ${theme} theme. Cinematic lighting, vibrant colors, soft focus background, ultra-detailed glass jar containing a miniature world. No text.`
    : `A single, cute, magical creature for a children's game. ${theme} style. 3D render style, high detail, transparent-looking background, friendly eyes. No text.`;

  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: type === 'background' ? "16:9" : "1:1" } }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (e) {
    console.error("Game Asset Gen Error:", e);
    return type === 'background' 
      ? 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=1000&auto=format&fit=crop'
      : '';
  }
};

/**
 * Discovery Quest: Generate image + 3 things to find
 */
export const generateDiscoveryQuest = async (ageGroup: ChildAgeGroup, language: Language) => {
  const imagePrompt = `A high-detail, whimsical "Search and Find" illustration for children aged ${ageGroup}. 
  Theme: A magical underwater library or a forest made of candy. 
  Style: Soft storybook art, bright colors, very complex with many small details. 
  Include exactly 3 specific unusual hidden items.`;

  try {
    const imgResponse = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts: [{ text: imagePrompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });

    let imageUrl = '';
    for (const part of imgResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    const textResponse = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Based on an image of a discovery scene, list 3 specific, tiny things for a child to find. 
      The child is aged ${ageGroup}. Respond in ${language}. 
      Return as JSON with "riddle" (overall instruction) and "items" (array of strings).`,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riddle: { type: Type.STRING },
            items: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    return { imageUrl, ...JSON.parse(textResponse.text) };
  } catch (e) {
    console.error(e);
    return null;
  }
};

/**
 * Care Quest: Handle nurturing logic
 */
export const processCareAction = async (input: string, context: string, language: Language) => {
  const prompt = `A child is trying to help a ${context} by saying: "${input}". 
  Evaluate if this is kind, helpful, or creative. 
  Respond as the character being helped. 
  If the input is kind, describe how you feel better/grow. 
  Respond in ${language}. Use emojis. Keep it under 2 sentences.`;

  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: prompt
  });
  return response.text;
};

/**
 * Brain Games: Generate logic puzzles
 */
export const generateBrainPuzzle = async (ageGroup: ChildAgeGroup, language: Language) => {
  const prompt = `Generate a fun logic puzzle or riddle for a child aged ${ageGroup}. 
  The puzzle should encourage lateral thinking. 
  Respond in ${language}. 
  Return as JSON with "puzzle", "hint", and "solution".`;

  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: prompt,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          puzzle: { type: Type.STRING },
          hint: { type: Type.STRING },
          solution: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateStoryStarter = async (ageGroup: ChildAgeGroup, language: Language): Promise<string> => {
  const prompt = `Gentle storyteller for children aged ${ageGroup}. Short story starter (2-3 sentences) in ${language}. End with a situation needing help. Simple and warm.`;
  const response = await ai.models.generateContent({ model: TEXT_MODEL, contents: prompt });
  return response.text || "Once upon a time...";
};

export const generateSpeech = async (text: string, language: Language): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: [{ parts: [{ text: `Say this warmly in ${language}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: language === Language.HINDI ? 'Kore' : 'Zephyr' } },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (e) { return undefined; }
};

export const createChildChatSession = (ageGroup: ChildAgeGroup, language: Language): Chat => {
  return ai.chats.create({
    model: TEXT_MODEL,
    config: {
      systemInstruction: `Friendly, safe AI Nesty for age ${ageGroup}. Speak ONLY in ${language}. Short, simple, positive answers. Use metaphors. Use emojis.`,
    },
  });
};

export const askParentAssistant = async (query: string, language: Language): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: query,
    config: { systemInstruction: `Helpful pedagogy expert for parents. Support growth/creativity. Respond in ${language}.` }
  });
  return response.text;
};
