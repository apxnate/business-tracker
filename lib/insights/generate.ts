import "server-only";
import { DEFAULT_MODEL, FALLBACK_MODEL, getGroqClient } from "@/lib/groq/client";
import { INSIGHTS_RETRY_REMINDER, INSIGHTS_SYSTEM_PROMPT } from "@/lib/groq/prompts";
import { insightContentSchema, type InsightContent } from "./schema";
import type { BusinessSnapshot } from "./snapshot";

/** Models occasionally wrap JSON in code fences despite instructions; strip them defensively. */
function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return JSON.parse(fenced ? fenced[1] : trimmed);
}

async function callGroq(
  model: string,
  snapshot: BusinessSnapshot,
  extraReminder?: string
): Promise<string> {
  const client = getGroqClient();

  const userContent = `${extraReminder ? `${extraReminder}\n\n` : ""}Business snapshot (last ${snapshot.periodDays} days):\n${JSON.stringify(snapshot)}`;

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: INSIGHTS_SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
    response_format: { type: "json_object" },
    temperature: 0.4,
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Groq returned an empty response.");
  return raw;
}

export async function generateInsightContent(
  snapshot: BusinessSnapshot
): Promise<{ content: InsightContent; model: string }> {
  try {
    const raw = await callGroq(DEFAULT_MODEL, snapshot);
    const parsed = insightContentSchema.parse(extractJson(raw));
    return { content: parsed, model: DEFAULT_MODEL };
  } catch {
    const raw = await callGroq(FALLBACK_MODEL, snapshot, INSIGHTS_RETRY_REMINDER);
    const parsed = insightContentSchema.parse(extractJson(raw));
    return { content: parsed, model: FALLBACK_MODEL };
  }
}
