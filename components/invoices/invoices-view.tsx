"use client";

import { useState, useTransition } from "react";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceRow } from "./invoice-row";
import { fetchInvoices } from "@/lib/invoices/actions";
import type { InvoiceListItem, InvoiceStatusFilter } from "@/lib/invoices/queries";

export function InvoicesView({
  initialInvoices,
  currency,
}: {
  initialInvoices: InvoiceListItem[];
  currency: string;
}) {
  const [status, setStatus] = useState<InvoiceStatusFilter>("all");
  const [invoices, setInvoices] = useState(initialInvoices);
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(next: string) {
    const nextStatus = next as InvoiceStatusFilter;
    setStatus(nextStatus);
    startTransition(async () => {
      const rows = await fetchInvoices(nextStatus);
      setInvoices(rows);
    });
  }

  return (
    <>
      <PageHeader title="Invoices" actionLabel="New Invoice" actionHref="/invoices/new" />

      <div className="border-b px-4 py-3 md:px-6">
        <Tabs value={status} onValueChange={handleStatusChange}>
          <TabsList className="h-11 w-full md:h-9 md:w-fit">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className={isPending ? "opacity-60" : undefined}>
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <p className="text-muted-foreground">
              {status === "all"
                ? "No invoices yet. Create your first one to start billing customers."
                : "No invoices match this filter."}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {invoices.map((invoice) => (
              <InvoiceRow key={invoice.id} invoice={invoice} currency={currency} />
            ))}
          </div>
        )}
      </div>

      <Fab label="New Invoice" href="/invoices/new" />
    </>
  );
}
