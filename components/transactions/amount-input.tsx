"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export function AmountInput({
  value,
  onChange,
  currencySymbol = "₱",
  className,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  currencySymbol?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const id = useId();

  function handleChange(raw: string) {
    let next = raw.replace(/[^\d.]/g, "");
    const firstDot = next.indexOf(".");
    if (firstDot !== -1) {
      next =
        next.slice(0, firstDot + 1) +
        next.slice(firstDot + 1).replace(/\./g, "");
      const [whole, decimals] = next.split(".");
      next =
        decimals !== undefined ? `${whole}.${decimals.slice(0, 2)}` : whole;
    }
    onChange(next);
  }

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <span className="text-3xl font-semibold text-muted-foreground">
        {currencySymbol}
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoFocus={autoFocus}
        placeholder="0.00"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full max-w-48 border-none bg-transparent text-center text-5xl font-semibold tabular-nums outline-none placeholder:text-muted-foreground/40"
      />
    </div>
  );
}
