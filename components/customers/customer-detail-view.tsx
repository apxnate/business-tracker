"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { TransactionFormModal } from "@/components/transactions/transaction-form-modal";
import { CustomerContactCard } from "./customer-contact-card";
import { CustomerStats } from "./customer-stats";
import { CustomerTimeline } from "./customer-timeline";
import { createTransaction } from "@/lib/transactions/actions";
import type { TransactionFormValues } from "@/lib/transactions/schema";
import type { Category } from "@/lib/db/schema";
import type {
  CustomerDetail,
  CustomerTimelineItem,
} from "@/lib/customers/queries";

export function CustomerDetailView({
  customer,
  timeline,
  categories,
  products,
  currency,
}: {
  customer: CustomerDetail;
  timeline: CustomerTimelineItem[];
  categories: Category[];
  products: { id: string; name: string }[];
  currency: string;
}) {
  const router = useRouter();
  const [saleOpen, setSaleOpen] = useState(false);

  async function handleCreateSale(values: TransactionFormValues) {
    try {
      await createTransaction(values);
      toast.success("Sale recorded.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't record sale."
      );
      throw error;
    }
  }

  return (
    <>
      <PageHeader
        title={customer.name}
        actionLabel="New Sale"
        onAction={() => setSaleOpen(true)}
      />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex justify-end">
          <Button variant="outline" asChild>
            <Link href="/invoices">
              <FileText className="size-4" />
              New Invoice
            </Link>
          </Button>
        </div>

        <CustomerContactCard customer={customer} />

        <CustomerStats stats={customer} currency={currency} />

        <div>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Timeline
          </h2>
          <CustomerTimeline items={timeline} currency={currency} />
        </div>
      </div>

      <Fab label="New Sale" onAction={() => setSaleOpen(true)} />

      <TransactionFormModal
        open={saleOpen}
        onOpenChange={setSaleOpen}
        title={`New sale — ${customer.name}`}
        categories={categories}
        customers={[{ id: customer.id, name: customer.name }]}
        products={products}
        defaultValues={{ kind: "income", customerId: customer.id }}
        onSubmit={handleCreateSale}
      />
    </>
  );
}
