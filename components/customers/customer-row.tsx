"use client";

import Link from "next/link";
import { formatCurrency, formatGroupLabel } from "@/lib/transactions/format";
import type { CustomerWithStats } from "@/lib/customers/queries";

export function CustomerRow({
  customer,
  currency,
}: {
  customer: CustomerWithStats;
  currency: string;
}) {
  const contact = [customer.email, customer.phone].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/customers/${customer.id}`}
      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent md:px-6"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{customer.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {contact || "No contact info"}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold tabular-nums">
          {formatCurrency(customer.totalRevenue, currency)}
        </p>
        <p className="text-xs text-muted-foreground">
          {customer.lastTransactionDate
            ? `Last: ${formatGroupLabel(customer.lastTransactionDate)}`
            : "No transactions yet"}
        </p>
      </div>
    </Link>
  );
}
