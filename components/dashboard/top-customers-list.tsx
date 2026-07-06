import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/transactions/format";
import type { TopCustomer } from "@/lib/dashboard/queries";

export function TopCustomersList({
  customers,
  currency,
}: {
  customers: TopCustomer[];
  currency: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Top customers
        </CardTitle>
      </CardHeader>
      <CardContent>
        {customers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No customer revenue in this period.
          </p>
        ) : (
          <ol className="flex flex-col gap-2 text-sm">
            {customers.map((c, i) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {i + 1}
                  </span>
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatCurrency(c.revenue, currency)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
