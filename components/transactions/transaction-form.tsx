"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AmountInput } from "./amount-input";
import { CategoryChips } from "./category-chips";
import {
  transactionFormSchema,
  type TransactionFormValues,
} from "@/lib/transactions/schema";
import type { Category } from "@/lib/db/schema";

export function TransactionForm({
  categories,
  customers,
  products,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = "Save",
}: {
  categories: Category[];
  customers: { id: string; name: string }[];
  products: { id: string; name: string }[];
  defaultValues?: Partial<TransactionFormValues>;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      kind: "expense",
      amount: "",
      categoryId: "",
      description: "",
      date: format(new Date(), "yyyy-MM-dd"),
      customerId: null,
      productId: null,
      ...defaultValues,
    },
  });

  const kind = form.watch("kind");
  const kindCategories = categories.filter((c) => c.kind === kind);

  function handleKindChange(nextKind: string) {
    form.setValue("kind", nextKind as "income" | "expense", {
      shouldValidate: true,
    });
    const stillValid = categories.some(
      (c) => c.id === form.getValues("categoryId") && c.kind === nextKind
    );
    if (!stillValid) form.setValue("categoryId", "");
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 md:px-0"
      >
        <Tabs value={kind} onValueChange={handleKindChange}>
          <TabsList className="h-11 w-full md:h-9">
            <TabsTrigger value="expense">Expense</TabsTrigger>
            <TabsTrigger value="income">Income</TabsTrigger>
          </TabsList>
        </Tabs>

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <AmountInput
                  value={field.value}
                  onChange={field.onChange}
                  autoFocus
                />
              </FormControl>
              <FormMessage className="text-center" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <CategoryChips
                  categories={kindCategories}
                  value={field.value || null}
                  onChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="Optional" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" className="h-11 md:h-9" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {kind === "income" && (
          <FormField
            control={form.control}
            name="customerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer</FormLabel>
                <Select
                  value={field.value ?? "none"}
                  onValueChange={(v) =>
                    field.onChange(v === "none" ? null : v)
                  }
                >
                  <FormControl>
                    <SelectTrigger className="h-11 w-full md:h-9">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">No customer</SelectItem>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {kind === "income" && (
          <FormField
            control={form.control}
            name="productId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product</FormLabel>
                <Select
                  value={field.value ?? "none"}
                  onValueChange={(v) =>
                    field.onChange(v === "none" ? null : v)
                  }
                >
                  <FormControl>
                    <SelectTrigger className="h-11 w-full md:h-9">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">No product</SelectItem>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Linking a product decrements its stock by 1.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="sticky bottom-0 -mx-4 mt-auto flex gap-2 border-t bg-background px-4 py-4 md:static md:mx-0 md:border-0 md:p-0 md:pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 md:h-9"
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            className="h-11 flex-1 md:h-9"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Saving..." : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}
