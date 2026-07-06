import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { insights } from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { buildBusinessSnapshot } from "@/lib/insights/snapshot";
import { generateInsightContent } from "@/lib/insights/generate";
import { getLatestInsight } from "@/lib/insights/queries";

const COOLDOWN_MS = 6 * 60 * 60 * 1000;

export async function POST() {
  const business = await getActiveBusiness();
  if (!business) {
    return NextResponse.json(
      { error: "No active business selected." },
      { status: 400 }
    );
  }

  const latest = await getLatestInsight(business.id);
  if (latest) {
    const elapsed = Date.now() - latest.generatedAt.getTime();
    if (elapsed < COOLDOWN_MS) {
      return NextResponse.json(
        {
          error: "Please wait before generating another insight.",
          retryAfterMs: COOLDOWN_MS - elapsed,
        },
        { status: 429 }
      );
    }
  }

  try {
    const snapshot = await buildBusinessSnapshot(
      business.id,
      business.name,
      business.currency
    );
    const { content, model } = await generateInsightContent(snapshot);

    const [created] = await db
      .insert(insights)
      .values({ businessId: business.id, content, model })
      .returning();

    return NextResponse.json({
      id: created.id,
      content,
      model: created.model,
      generatedAt: created.generatedAt,
    });
  } catch (error) {
    console.error("Insight generation failed:", error);
    return NextResponse.json(
      { error: "Couldn't generate insights right now. Please try again." },
      { status: 502 }
    );
  }
}
