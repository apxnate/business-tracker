"use client";

import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/transactions/category-icons";
import type { Category } from "@/lib/db/schema";

export function CategoryChips({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string | null;
  onChange: (categoryId: string) => void;
}) {
  if (categories.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No categories for this kind yet. Add one from Settings.
      </p>
    );
  }

  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="radiogroup"
      aria-label="Category"
    >
      {categories.map((category) => {
        const Icon = getCategoryIcon(category.name, category.kind);
        const selected = category.id === value;
        return (
          <button
            key={category.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(category.id)}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
              selected ? "border-current" : "border-border hover:bg-accent"
            )}
            style={{
              backgroundColor: selected ? `${category.color}1f` : undefined,
              borderColor: selected ? category.color : undefined,
            }}
          >
            <Icon className="size-4" style={{ color: category.color }} />
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
