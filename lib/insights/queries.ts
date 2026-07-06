import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { insights } from "@/lib/db/schema";
import { insightContentSchema, type InsightContent } from "./schema";

export type InsightRecord = {
  id: string;
  content: InsightContent;
  model: string;
  generatedAt: Date;
};

function parseInsight(row: typeof insights.$inferSelect): InsightRecord | null {
  const parsed = insightContentSchema.safeParse(row.content);
  if (!parsed.success) return null;
  return {
    id: row.id,
    content: parsed.data,
    model: row.model,
    generatedAt: row.generatedAt,
  };
}

export async function getInsights(
  businessId: string,
  limit = 20
): Promise<InsightRecord[]> {
  const rows = await db
    .select()
    .from(insights)
    .where(eq(insights.businessId, businessId))
    .orderBy(desc(insights.generatedAt))
    .limit(limit);

  return rows.map(parseInsight).filter((r): r is InsightRecord => r !== null);
}

export async function getLatestInsight(
  businessId: string
): Promise<InsightRecord | null> {
  const [row] = await db
    .select()
    .from(insights)
    .where(eq(insights.businessId, businessId))
    .orderBy(desc(insights.generatedAt))
    .limit(1);

  return row ? parseInsight(row) : null;
}
