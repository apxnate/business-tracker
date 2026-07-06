import Link from "next/link";
import { AlertTriangle, PackageX, ReceiptText } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/transactions/format";
import type { DashboardAlerts } from "@/lib/dashboard/queries";

export function AlertsPanel({
  alerts,
  currency,
}: {
  alerts: DashboardAlerts;
  currency: string;
}) {
  const hasAlerts =
    alerts.overdueInvoiceCount > 0 ||
    alerts.lowStockCount > 0 ||
    alerts.overBudgetCategories.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!hasAlerts && (
          <p className="text-sm text-muted-foreground">
            Nothing needs your attention right now.
          </p>
        )}

        {alerts.overdueInvoiceCount > 0 && (
          <Link
            href="/invoices"
            className="flex items-center justify-between gap-2 rounded-md border p-3 text-sm hover:bg-accent"
          >
            <span className="flex items-center gap-2">
              <ReceiptText className="size-4 text-destructive" />
              Overdue invoices
            </span>
            <span className="font-medium tabular-nums">
              {alerts.overdueInvoiceCount}
            </span>
          </Link>
        )}

        {alerts.lowStockCount > 0 && (
          <Link
            href="/inventory"
            className="flex items-center justify-between gap-2 rounded-md border p-3 text-sm hover:bg-accent"
          >
            <span className="flex items-center gap-2">
              <PackageX className="size-4 text-destructive" />
              Low stock products
            </span>
            <span className="font-medium tabular-nums">
              {alerts.lowStockCount}
            </span>
          </Link>
        )}

        {alerts.overBudgetCategories.length > 0 && (
          <div className="rounded-md border p-3 text-sm">
            <span className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4 text-destructive" />
              Over budget this month
            </span>
            <ul className="mt-2 flex flex-col gap-1">
              {alerts.overBudgetCategories.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between text-muted-foreground"
                >
                  <span>{c.name}</span>
                  <span className="tabular-nums">
                    {formatCurrency(c.spent, currency)} /{" "}
                    {formatCurrency(c.budget, currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
