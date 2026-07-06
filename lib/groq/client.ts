import "server-only";
import Groq from "groq-sdk";

/** Best quality; used for the first generation attempt. */
export const DEFAULT_MODEL = "llama-3.3-70b-versatile";
/** Faster and lighter; used for the retry attempt after a validation failure. */
export const FALLBACK_MODEL = "llama-3.1-8b-instant";

let client: Groq | null = null;

export function getGroqClient(): Groq {
  if (!client) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not set.");
    }
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}
