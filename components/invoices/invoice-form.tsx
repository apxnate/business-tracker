"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format } from "date-fns";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CustomerCombobox } from "@/components/customers/customer-combobox";
import { InvoiceLineItemRow } from "./invoice-line-item-row";
import { invoiceFormSchema, type InvoiceFormValues } from "@/lib/invoices/schema";
import { computeInvoiceTotals } from "@/lib/invoices/constants";
import { formatCurrency } from "@/lib/transactions/format";

export function InvoiceForm({
  customers,
  products,
  onCreateCustomer,
  currency,
  onSubmit,
}: {
  customers: { id: string; name: string }[];
  products: { id: string; name: string; price: string }[];
  onCreateCustomer: (name: string) => Promise<string | null>;
  currency: string;
  onSubmit: (
    values: InvoiceFormValues,
    status: "draft" | "sent"
  ) => Promise<void>;
}) {
  const [pendingStatus, setPendingStatus] = useState<"draft" | "sent" | null>(
    null
  );

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      customerId: "",
      issuedDate: format(new Date(), "yyyy-MM-dd"),
      dueDate: format(addDays(new Date(), 30), "yyyy-MM-dd"),
      taxPercent: "0",
      items: [
        { productId: null, description: "", quantity: "1", unitPrice: "0.00" },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const items = form.watch("items");
  const taxPercent = form.watch("taxPercent");
  const { subtotal, tax, total } = computeInvoiceTotals(items, taxPercent);

  async function handleSubmit(
    values: InvoiceFormValues,
    status: "draft" | "sent"
  ) {
    setPendingStatus(status);
    try {
      await onSubmit(values, status);
    } finally {
      setPendingStatus(null);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer</FormLabel>
              <FormControl>
                <CustomerCombobox
                  customers={customers}
                  value={field.value || null}
                  onChange={(id) => field.onChange(id ?? "")}
                  onCreate={onCreateCustomer}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="issuedDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Issue date</FormLabel>
                <FormControl>
                  <Input type="date" className="h-11 md:h-9" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Due date</FormLabel>
                <FormControl>
                  <Input type="date" className="h-11 md:h-9" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Line items</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  productId: null,
                  description: "",
                  quantity: "1",
                  unitPrice: "0.00",
                })
              }
            >
              <Plus className="size-4" />
              Add item
            </Button>
          </div>
          {form.formState.errors.items?.message && (
            <p className="text-sm text-destructive">
              {form.formState.errors.items.message}
            </p>
          )}
          {fields.map((field, index) => (
            <InvoiceLineItemRow
              key={field.id}
              form={form}
              index={index}
              products={products}
              currency={currency}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
        </div>

        <FormField
          control={form.control}
          name="taxPercent"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tax (%)</FormLabel>
              <FormControl>
                <Input inputMode="decimal" className="h-11 md:h-9" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-1 rounded-md border p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">
              {formatCurrency(subtotal, currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span className="tabular-nums">{formatCurrency(tax, currency)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(total, currency)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 md:h-9"
            disabled={pendingStatus !== null}
            onClick={form.handleSubmit((values) =>
              handleSubmit(values, "draft")
            )}
          >
            {pendingStatus === "draft" ? "Saving..." : "Save as draft"}
          </Button>
          <Button
            type="button"
            className="h-11 flex-1 md:h-9"
            disabled={pendingStatus !== null}
            onClick={form.handleSubmit((values) =>
              handleSubmit(values, "sent")
            )}
          >
            {pendingStatus === "sent" ? "Saving..." : "Save & mark as sent"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
