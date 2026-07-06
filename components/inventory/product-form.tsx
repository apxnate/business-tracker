"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/inventory/schema";
import { computeMargin } from "@/lib/inventory/constants";

export function ProductForm({
  currentStock,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = "Save",
}: {
  currentStock?: number;
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const isEditing = currentStock !== undefined;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      sku: "",
      price: "",
      cost: "",
      stock: "0",
      lowStockThreshold: "0",
      ...defaultValues,
    },
  });

  const price = parseFloat(form.watch("price")) || 0;
  const cost = parseFloat(form.watch("cost")) || 0;
  const margin = computeMargin(price, cost);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 md:px-0"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Iced Coffee" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="sku"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SKU</FormLabel>
              <FormControl>
                <Input placeholder="Auto-generated if left blank" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Selling price</FormLabel>
                <FormControl>
                  <Input inputMode="decimal" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cost"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Cost price</FormLabel>
                <FormControl>
                  <Input inputMode="decimal" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className="text-sm text-muted-foreground">
          Margin:{" "}
          <span className="font-medium text-foreground">
            {margin === null ? "—" : `${margin.toFixed(1)}%`}
          </span>
        </p>

        {isEditing ? (
          <p className="text-sm text-muted-foreground">
            Current stock:{" "}
            <span className="font-medium text-foreground">
              {currentStock}
            </span>
            . Use the stock actions on the product row to adjust it.
          </p>
        ) : (
          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Opening stock</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" placeholder="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="lowStockThreshold"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Low stock threshold</FormLabel>
              <FormControl>
                <Input inputMode="numeric" placeholder="0" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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
