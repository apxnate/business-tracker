"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { InsightCards } from "./insight-cards";
import { cn } from "@/lib/utils";
import type { InsightRecord } from "@/lib/insights/queries";

export function InsightHistoryItem({ insight }: { insight: InsightRecord }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-md border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {insight.content.summary}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Intl.DateTimeFormat("en-PH", {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(insight.generatedAt)}
            {" · "}
            {insight.model}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="border-t px-4 py-4">
          <InsightCards content={insight.content} />
        </div>
      )}
    </div>
  );
}
