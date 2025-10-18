import { GoogleGenAI, Chat } from "@google/genai";
import type { Message } from "../types";
import { Role } from "../types";

// Per coding guidelines, the API key must be obtained from the environment variable.
// The execution environment is assumed to have this variable pre-configured.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const model = 'gemini-2.5-flash';

export async function* streamChatResponse(history: Message[], newMessage: string) {
  const chat: Chat = ai.chats.create({
    model: model,
    history: history.map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: [{ text: msg.content }],
    })),
  });

  const stream = await chat.sendMessageStream({ message: newMessage });

  for await (const chunk of stream) {
    if (chunk.text) {
        yield chunk.text;
    }
  }
}
