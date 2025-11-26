import { GoogleGenAI, Modality } from "@google/genai";

// Ensure API Key is available
const apiKey = process.env.API_KEY || '';
if (!apiKey) {
  console.error("API Key is missing. Please set process.env.API_KEY.");
}

const ai = new GoogleGenAI({ apiKey });

/**
 * Converts a File object to a Base64 string suitable for the API.
 */
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Chat with Text Only
 */
export const generateTextResponse = async (prompt: string, history: any[] = []) => {
  try {
    // Basic text tasks use gemini-2.5-flash
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...history, 
        { role: 'user', parts: [{ text: prompt }] }
      ],
    });
    return response.text;
  } catch (error) {
    console.error("Error generating text:", error);
    return "দুঃখিত, আমি এখন উত্তর দিতে পারছি না।";
  }
};

/**
 * Analyze Image (Vision)
 */
export const analyzeImage = async (file: File, prompt: string) => {
  try {
    const base64Data = await fileToGenerativePart(file);
    
    // Using gemini-2.5-flash for multimodal tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error analyzing image:", error);
    return "ছবি বিশ্লেষণ করতে সমস্যা হয়েছে।";
  }
};

/**
 * Process Audio File (Multimodal)
 */
export const processAudioFile = async (file: File, promptText: string): Promise<string> => {
  try {
    const base64Data = await fileToGenerativePart(file);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: promptText }
        ]
      }
    });

    return response.text || "দুঃখিত, অডিও বুঝতে সমস্যা হয়েছে।";
  } catch (error) {
    console.error("Error processing audio file:", error);
    return "অডিও প্রসেস করতে সমস্যা হয়েছে।";
  }
};

/**
 * Text to Speech using Gemini
 */
export const generateSpeech = async (text: string): Promise<AudioBuffer | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore, Puck, Charon, Fenrir, Zephyr
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;

    // Decode Audio
    const outputAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    return await outputAudioContext.decodeAudioData(bytes.buffer);

  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};
