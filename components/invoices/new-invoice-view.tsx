"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "./invoice-form";
import { createCustomer } from "@/lib/customers/actions";
import { createInvoice } from "@/lib/invoices/actions";
import type { InvoiceFormValues } from "@/lib/invoices/schema";

export function NewInvoiceView({
  initialCustomers,
  products,
  currency,
}: {
  initialCustomers: { id: string; name: string }[];
  products: { id: string; name: string; price: string }[];
  currency: string;
}) {
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);

  async function handleCreateCustomer(name: string): Promise<string | null> {
    try {
      const created = await createCustomer({
        name,
        email: "",
        phone: "",
        notes: "",
      });
      setCustomers((prev) =>
        [...prev, { id: created.id, name: created.name }].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
      toast.success("Customer added.");
      return created.id;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add customer."
      );
      return null;
    }
  }

  async function handleSubmit(
    values: InvoiceFormValues,
    status: "draft" | "sent"
  ) {
    try {
      const invoice = await createInvoice(values, status);
      toast.success(
        status === "sent" ? "Invoice sent." : "Invoice saved as draft."
      );
      router.push(`/invoices/${invoice.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't create invoice."
      );
    }
  }

  return (
    <>
      <PageHeader title="New Invoice" />
      <div className="mx-auto w-full max-w-2xl px-4 py-6 md:px-6">
        <InvoiceForm
          customers={customers}
          products={products}
          onCreateCustomer={handleCreateCustomer}
          currency={currency}
          onSubmit={handleSubmit}
        />
      </div>
    </>
  );
}
