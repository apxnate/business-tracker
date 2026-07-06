"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const COOLDOWN_MS = 6 * 60 * 60 * 1000;

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

export function GenerateButton({
  lastGeneratedAt,
  isGenerating,
  onGenerate,
}: {
  lastGeneratedAt: Date | null;
  isGenerating: boolean;
  onGenerate: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!lastGeneratedAt) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [lastGeneratedAt]);

  const elapsed = lastGeneratedAt ? now - lastGeneratedAt.getTime() : COOLDOWN_MS;
  const remaining = COOLDOWN_MS - elapsed;
  const isCoolingDown = remaining > 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        size="lg"
        className="h-12 gap-2 px-6"
        disabled={isCoolingDown || isGenerating}
        onClick={onGenerate}
      >
        {isGenerating ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="size-4" />
            Generate insights
          </>
        )}
      </Button>
      {isCoolingDown && !isGenerating && (
        <p className="text-xs text-muted-foreground">
          Next generation available in {formatCountdown(remaining)}
        </p>
      )}
    </div>
  );
}
