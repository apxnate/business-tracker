"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { InvoicePrintView } from "./invoice-print-view";
import { MarkPaidDialog } from "./mark-paid-dialog";
import { markInvoicePaid, markInvoiceSent } from "@/lib/invoices/actions";
import type { MarkPaidValues } from "@/lib/invoices/schema";
import type { Category } from "@/lib/db/schema";
import type { InvoiceDetail } from "@/lib/invoices/queries";

export function InvoiceDetailView({
  invoice,
  categories,
  businessName,
  currency,
}: {
  invoice: InvoiceDetail;
  categories: Category[];
  businessName: string;
  currency: string;
}) {
  const router = useRouter();
  const [markPaidOpen, setMarkPaidOpen] = useState(false);
  const [isMarkingSent, setIsMarkingSent] = useState(false);

  async function handleMarkSent() {
    setIsMarkingSent(true);
    try {
      await markInvoiceSent(invoice.id);
      toast.success("Invoice marked as sent.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't update invoice."
      );
    } finally {
      setIsMarkingSent(false);
    }
  }

  async function handleMarkPaid(values: MarkPaidValues) {
    try {
      await markInvoicePaid(invoice.id, values);
      toast.success("Invoice marked as paid.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't mark invoice as paid."
      );
      throw error;
    }
  }

  return (
    <>
      <PageHeader
        title={invoice.invoiceNumber}
        actionLabel="Print"
        onAction={() => window.print()}
      />

      <div className="flex flex-col gap-4 px-4 py-6 md:px-6">
        <div className="flex flex-wrap justify-end gap-2 print:hidden">
          {invoice.status === "draft" && (
            <Button
              variant="outline"
              onClick={handleMarkSent}
              disabled={isMarkingSent}
            >
              {isMarkingSent ? "Saving..." : "Mark as sent"}
            </Button>
          )}
          {(invoice.status === "sent" || invoice.status === "overdue") && (
            <Button onClick={() => setMarkPaidOpen(true)}>Mark as paid</Button>
          )}
        </div>

        <InvoicePrintView
          invoice={invoice}
          businessName={businessName}
          currency={currency}
        />
      </div>

      <Fab label="Print" icon={Printer} onAction={() => window.print()} />

      <MarkPaidDialog
        open={markPaidOpen}
        onOpenChange={setMarkPaidOpen}
        categories={categories}
        onSubmit={handleMarkPaid}
      />
    </>
  );
}
