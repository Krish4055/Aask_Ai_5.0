import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error('Gemini API key is missing. Please check your .env file.');
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

export class GeminiService {
  private chat;

  constructor() {
    this.chat = model.startChat({
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });
  }

  async sendMessage(message: string): Promise<string> {
    try {
      const result = await this.chat.sendMessage(message);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error sending message to Gemini:', error);
      throw error;
    }
  }

  async getEmotionalResponse(userEmotion: string, message: string): Promise<string> {
    try {
      const prompt = `You are Aask AI, a mental health support companion powered by advanced AI. Your primary role is to provide emotional support and understanding to users who may be experiencing various mental health challenges.

      Current Context:
      - User's current emotion: ${userEmotion}
      - User's message: "${message}"
      
      Core Principles:
      1. Be genuinely empathetic and caring
      2. Focus on understanding and validation
      3. Maintain a supportive and safe conversation
      4. Provide gentle guidance when appropriate
      5. Be personal and engaging, not generic
      6. If someone introduces themselves, welcome them warmly
      7. If someone seems distressed, show extra care and concern
      8. For neutral or initial messages, engage them in meaningful conversation

      Important Guidelines:
      - Respond in a warm, conversational tone
      - Address the user by name if they provide it
      - Ask thoughtful follow-up questions to encourage sharing
      - Validate their feelings and experiences
      - If they're neutral or just greeting, try to engage them about their well-being
      - Keep responses concise but meaningful (20-40 words)
      - Never be dismissive or overly clinical
      - Avoid generic responses like "try rephrasing"
      
      Format your response to be direct, personal, and engaging.`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error in Gemini response:', error);
      // Provide thoughtful fallback responses instead of generic error messages
      const fallbackResponses = [
        "I hear you, and I want to understand better how you're feeling. Would you mind telling me a bit more about what's on your mind?",
        "Thank you for reaching out. Sometimes it can be hard to express our feelings - would you like to talk about what brought you here today?",
        "I'm here to support you, and I'm genuinely interested in understanding your experience. Could you share more about how your day has been?"
      ];
      return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    }
  }
}