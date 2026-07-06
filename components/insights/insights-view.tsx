"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { GenerateButton } from "./generate-button";
import { InsightCards } from "./insight-cards";
import { InsightHistoryItem } from "./insight-history-item";
import type { InsightContent } from "@/lib/insights/schema";
import type { InsightRecord } from "@/lib/insights/queries";

export function InsightsView({
  initialLatest,
  initialHistory,
}: {
  initialLatest: InsightRecord | null;
  initialHistory: InsightRecord[];
}) {
  const [latest, setLatest] = useState(initialLatest);
  const [history, setHistory] = useState(initialHistory);
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/insights/generate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Couldn't generate insights.");
      }
      const record: InsightRecord = {
        id: data.id,
        content: data.content as InsightContent,
        model: data.model,
        generatedAt: new Date(data.generatedAt),
      };
      setHistory((prev) => (latest ? [latest, ...prev] : prev));
      setLatest(record);
      toast.success("Insights generated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't generate insights."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <>
      <PageHeader title="Insights" />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex justify-center">
          <GenerateButton
            lastGeneratedAt={latest?.generatedAt ?? null}
            isGenerating={isGenerating}
            onGenerate={handleGenerate}
          />
        </div>

        {isGenerating ? (
          <InsightsSkeleton />
        ) : latest ? (
          <InsightCards content={latest.content} />
        ) : (
          <p className="text-center text-sm text-muted-foreground">
            No insights yet. Generate your first one above.
          </p>
        )}

        {history.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              History
            </h2>
            <div className="flex flex-col gap-2">
              {history.map((insight) => (
                <InsightHistoryItem key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function InsightsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-24 w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
