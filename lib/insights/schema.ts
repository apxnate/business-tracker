import { z } from "zod";

export const insightOpportunitySchema = z.object({
  title: z.string().min(1),
  action: z.string().min(1),
  expectedImpact: z.string().min(1),
});

export const insightContentSchema = z.object({
  summary: z.string().min(1),
  wins: z.array(z.string().min(1)).min(1).max(5),
  risks: z.array(z.string().min(1)).min(1).max(5),
  opportunities: z.array(insightOpportunitySchema).min(1).max(5),
  focusMetric: z.object({
    name: z.string().min(1),
    why: z.string().min(1),
  }),
});

export type InsightContent = z.infer<typeof insightContentSchema>;
export type InsightOpportunity = z.infer<typeof insightOpportunitySchema>;
