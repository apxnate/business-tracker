"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  stockAdjustmentSchema,
  type StockAdjustmentValues,
} from "@/lib/inventory/schema";
import { STOCK_MOVEMENT_REASON_LABELS } from "@/lib/inventory/constants";

export function StockAdjustmentForm({
  defaultDirection,
  onSubmit,
  onCancel,
}: {
  defaultDirection: "add" | "subtract";
  onSubmit: (values: StockAdjustmentValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const form = useForm<StockAdjustmentValues>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      direction: defaultDirection,
      quantity: "1",
      reason: defaultDirection === "add" ? "purchase" : "sale",
      note: "",
    },
  });

  const direction = form.watch("direction");

  function handleDirectionChange(next: string) {
    form.setValue("direction", next as "add" | "subtract");
    form.setValue("reason", next === "add" ? "purchase" : "sale");
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 md:px-0"
      >
        <Tabs value={direction} onValueChange={handleDirectionChange}>
          <TabsList className="h-11 w-full md:h-9">
            <TabsTrigger value="add">+ Stock</TabsTrigger>
            <TabsTrigger value="subtract">- Stock</TabsTrigger>
          </TabsList>
        </Tabs>

        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity</FormLabel>
              <FormControl>
                <Input inputMode="numeric" placeholder="1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="h-11 w-full md:h-9">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(STOCK_MOVEMENT_REASON_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note</FormLabel>
              <FormControl>
                <Input placeholder="Optional" {...field} />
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
            {form.formState.isSubmitting ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
