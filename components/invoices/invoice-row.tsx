"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_VARIANT,
} from "@/lib/invoices/constants";
import { formatCurrency, formatGroupLabel } from "@/lib/transactions/format";
import type { InvoiceListItem } from "@/lib/invoices/queries";

export function InvoiceRow({
  invoice,
  currency,
}: {
  invoice: InvoiceListItem;
  currency: string;
}) {
  return (
    <Link
      href={`/invoices/${invoice.id}`}
      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent md:px-6"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{invoice.invoiceNumber}</p>
        <p className="truncate text-xs text-muted-foreground">
          {invoice.customer.name}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold tabular-nums">
          {formatCurrency(invoice.total, currency)}
        </p>
        <p className="text-xs text-muted-foreground">
          Due {formatGroupLabel(invoice.dueDate)}
        </p>
      </div>
      <Badge variant={INVOICE_STATUS_VARIANT[invoice.status] ?? "outline"}>
        {INVOICE_STATUS_LABELS[invoice.status]}
      </Badge>
    </Link>
  );
}
