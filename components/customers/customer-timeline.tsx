import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCategoryIcon } from "@/lib/transactions/category-icons";
import {
  formatCurrency,
  formatGroupLabel,
  formatSignedCurrency,
} from "@/lib/transactions/format";
import type { CustomerTimelineItem } from "@/lib/customers/queries";

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  paid: "default",
  sent: "secondary",
  overdue: "destructive",
  draft: "outline",
};

export function CustomerTimeline({
  items,
  currency,
}: {
  items: CustomerTimelineItem[];
  currency: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-md border px-4 py-6 text-center text-sm text-muted-foreground">
        No activity yet.
      </p>
    );
  }

  return (
    <div className="divide-y rounded-md border">
      {items.map((item) => {
        if (item.type === "transaction") {
          const Icon = getCategoryIcon(item.categoryName, item.kind);
          return (
            <div
              key={`t-${item.id}`}
              className="flex items-center gap-3 px-4 py-3"
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {item.description || item.categoryName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatGroupLabel(item.date)}
                </p>
              </div>
              <span
                className={`shrink-0 text-sm font-semibold tabular-nums ${
                  item.kind === "income"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : ""
                }`}
              >
                {formatSignedCurrency(item.amount, item.kind, currency)}
              </span>
            </div>
          );
        }

        return (
          <div
            key={`i-${item.id}`}
            className="flex items-center gap-3 px-4 py-3"
          >
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                Invoice {item.invoiceNumber}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatGroupLabel(item.date)}
              </p>
            </div>
            <Badge variant={STATUS_VARIANT[item.status] ?? "outline"}>
              {item.status}
            </Badge>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {formatCurrency(item.total, currency)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
