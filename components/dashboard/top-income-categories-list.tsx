import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/transactions/format";
import type { CategoryTotal } from "@/lib/dashboard/queries";

export function TopIncomeCategoriesList({
  categories,
  currency,
}: {
  categories: CategoryTotal[];
  currency: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Top income categories
        </CardTitle>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No income in this period.
          </p>
        ) : (
          <ol className="flex flex-col gap-2 text-sm">
            {categories.map((c, i) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {i + 1}
                  </span>
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatCurrency(c.total, currency)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
