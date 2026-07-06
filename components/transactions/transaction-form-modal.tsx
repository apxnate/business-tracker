"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { TransactionForm } from "./transaction-form";
import type { TransactionFormValues } from "@/lib/transactions/schema";
import type { Category } from "@/lib/db/schema";

export function TransactionFormModal({
  open,
  onOpenChange,
  title,
  categories,
  customers,
  defaultValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  categories: Category[];
  customers: { id: string; name: string }[];
  defaultValues?: Partial<TransactionFormValues>;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
}) {
  const isMobile = useIsMobile();

  async function handleSubmit(values: TransactionFormValues) {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch {
      // Error already surfaced via toast by the caller; keep the modal open.
    }
  }

  const formContent = (
    <TransactionForm
      categories={categories}
      customers={customers}
      defaultValues={defaultValues}
      onSubmit={handleSubmit}
      onCancel={() => onOpenChange(false)}
    />
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="flex max-h-[90dvh] flex-col gap-0 rounded-t-2xl pb-[env(safe-area-inset-bottom)]"
        >
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription className="sr-only">
              {title} form
            </SheetDescription>
          </SheetHeader>
          {formContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {title} form
          </DialogDescription>
        </DialogHeader>
        {formContent}
      </DialogContent>
    </Dialog>
  );
}
