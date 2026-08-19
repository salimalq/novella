import Groq from "groq-sdk";

// Free tier, no billing required — see https://console.groq.com/docs/models
export const CHAT_MODEL = "openai/gpt-oss-120b";
// The only current Groq model with both vision and tool-use support.
export const VISION_MODEL = "qwen/qwen3.6-27b";

let client: Groq | null = null;

export function getGroqClient(): Groq {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("MISSING_API_KEY");
  }
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}
