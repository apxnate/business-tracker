import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardSummary } from "@/lib/transactions/queries";
import { formatCurrency } from "@/lib/transactions/format";

export async function DashboardSummary({
  businessId,
  currency,
}: {
  businessId: string;
  currency: string;
}) {
  const summary = await getDashboardSummary(businessId);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Today&apos;s income
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(summary.todayIncome, currency)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Today&apos;s expenses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums">
            {formatCurrency(summary.todayExpense, currency)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            This month&apos;s net
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p
            className={`text-2xl font-semibold tabular-nums ${
              summary.monthNet >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-destructive"
            }`}
          >
            {summary.monthNet >= 0 ? "+" : "-"}
            {formatCurrency(Math.abs(summary.monthNet), currency)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
