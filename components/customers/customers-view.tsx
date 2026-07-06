"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { Input } from "@/components/ui/input";
import { CustomerRow } from "./customer-row";
import { CustomerFormModal } from "./customer-form-modal";
import { createCustomer } from "@/lib/customers/actions";
import type { CustomerFormValues } from "@/lib/customers/schema";
import type { CustomerWithStats } from "@/lib/customers/queries";

export function CustomersView({
  initialCustomers,
  currency,
}: {
  initialCustomers: CustomerWithStats[];
  currency: string;
}) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.email ?? "").toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  async function handleCreate(values: CustomerFormValues) {
    try {
      const created = await createCustomer(values);
      setCustomers((prev) =>
        [
          ...prev,
          {
            ...created,
            totalRevenue: 0,
            lastTransactionDate: null,
            transactionCount: 0,
          },
        ].sort((a, b) => a.name.localeCompare(b.name))
      );
      toast.success("Customer added.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add customer."
      );
      throw error;
    }
  }

  return (
    <>
      <PageHeader
        title="Customers"
        actionLabel="New Customer"
        onAction={() => setAddOpen(true)}
      />

      <div className="border-b px-4 py-3 md:px-6">
        <Input
          placeholder="Search by name, email, or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 md:h-9"
        />
      </div>

      <div className="divide-y">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <p className="text-muted-foreground">
              {customers.length === 0
                ? "No customers yet. Add your first one to start tracking sales history."
                : "No customers match your search."}
            </p>
          </div>
        ) : (
          filtered.map((customer) => (
            <CustomerRow
              key={customer.id}
              customer={customer}
              currency={currency}
            />
          ))
        )}
      </div>

      <Fab label="New Customer" onAction={() => setAddOpen(true)} />

      <CustomerFormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add customer"
        onSubmit={handleCreate}
      />
    </>
  );
}
