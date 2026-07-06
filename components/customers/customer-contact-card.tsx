"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail, Pencil, Phone, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CustomerForm } from "./customer-form";
import { updateCustomer } from "@/lib/customers/actions";
import type { CustomerFormValues } from "@/lib/customers/schema";

type ContactFields = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
};

export function CustomerContactCard({
  customer: initialCustomer,
}: {
  customer: ContactFields;
}) {
  const [customer, setCustomer] = useState(initialCustomer);
  const [editing, setEditing] = useState(false);

  async function handleSave(values: CustomerFormValues) {
    try {
      const updated = await updateCustomer(customer.id, values);
      setCustomer(updated);
      setEditing(false);
      toast.success("Customer updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't update customer."
      );
      throw error;
    }
  }

  if (editing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Contact info</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm
            defaultValues={{
              name: customer.name,
              email: customer.email ?? "",
              phone: customer.phone ?? "",
              notes: customer.notes ?? "",
            }}
            onSubmit={handleSave}
            onCancel={() => setEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Contact info</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setEditing(true)}
          aria-label="Edit contact info"
        >
          <Pencil className="size-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        <p className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-muted-foreground" />
          {customer.email || (
            <span className="text-muted-foreground">No email</span>
          )}
        </p>
        <p className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          {customer.phone || (
            <span className="text-muted-foreground">No phone</span>
          )}
        </p>
        {customer.notes && (
          <p className="flex items-start gap-2">
            <StickyNote className="size-4 shrink-0 text-muted-foreground" />
            <span className="whitespace-pre-wrap">{customer.notes}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
