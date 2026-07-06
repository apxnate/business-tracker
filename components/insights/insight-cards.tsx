"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, Sparkles, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { InsightContent } from "@/lib/insights/schema";

export function InsightCards({ content }: { content: InsightContent }) {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{content.summary}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-emerald-600/30 bg-emerald-50/50 dark:border-emerald-400/20 dark:bg-emerald-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="size-4" />
              Wins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm">
              {content.wins.map((win, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    •
                  </span>
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-amber-600/30 bg-amber-50/50 dark:border-amber-400/20 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
              <AlertTriangle className="size-4" />
              Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm">
              {content.risks.map((risk, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-600 dark:text-amber-400">•</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {content.opportunities.map((opportunity, i) => (
            <OpportunityItem key={i} opportunity={opportunity} />
          ))}
        </CardContent>
      </Card>

      <Card className="border-blue-600/30 bg-blue-50/50 dark:border-blue-400/20 dark:bg-blue-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400">
            <Sparkles className="size-4" />
            Focus this week: {content.focusMetric.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{content.focusMetric.why}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function OpportunityItem({
  opportunity,
}: {
  opportunity: InsightContent["opportunities"][number];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-md border border-blue-600/30 bg-blue-50/50 dark:border-blue-400/20 dark:bg-blue-950/20">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-3 text-left text-sm font-medium text-blue-700 dark:text-blue-400"
      >
        {opportunity.title}
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-2 border-t border-blue-600/20 px-3 py-3 text-sm dark:border-blue-400/20">
          <p>
            <span className="font-medium text-foreground">Action: </span>
            <span className="text-muted-foreground">{opportunity.action}</span>
          </p>
          <p>
            <span className="font-medium text-foreground">
              Expected impact:{" "}
            </span>
            <span className="text-muted-foreground">
              {opportunity.expectedImpact}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
