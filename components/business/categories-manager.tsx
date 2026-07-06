"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createCategory, deleteCategory, updateCategory } from "@/lib/business/actions";
import { formatCurrency } from "@/lib/transactions/format";
import type { Business, Category } from "@/lib/db/schema";

export function CategoriesManager({
  businesses,
  selectedBusinessId,
  categories,
}: {
  businesses: Business[];
  selectedBusinessId: string;
  categories: Category[];
}) {
  const router = useRouter();

  function handleBusinessChange(businessId: string) {
    router.push(`/settings/businesses?businessId=${businessId}`);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Select
          value={selectedBusinessId}
          onValueChange={handleBusinessChange}
        >
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {businesses.map((business) => (
              <SelectItem key={business.id} value={business.id}>
                {business.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <CategoryFormDialog
          businessId={selectedBusinessId}
          trigger={<Button size="sm">Add category</Button>}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead>Monthly budget</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="text-center text-muted-foreground"
              >
                No categories yet.
              </TableCell>
            </TableRow>
          ) : (
            categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                businessId={selectedBusinessId}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function CategoryRow({
  category,
  businessId,
}: {
  category: Category;
  businessId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteCategory(category.id);
        router.refresh();
        toast.success("Category deleted.");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Couldn't delete category."
        );
      }
    });
  }

  return (
    <TableRow>
      <TableCell className="font-medium">
        <span className="flex items-center gap-2">
          <span
            className="size-3 shrink-0 rounded-full border"
            style={{ backgroundColor: category.color }}
          />
          {category.name}
        </span>
      </TableCell>
      <TableCell>
        <Badge variant={category.kind === "income" ? "default" : "secondary"}>
          {category.kind === "income" ? "Income" : "Expense"}
        </Badge>
      </TableCell>
      <TableCell className="text-muted-foreground">
        {category.monthlyBudget ? formatCurrency(category.monthlyBudget) : "—"}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <CategoryFormDialog
            businessId={businessId}
            category={category}
            trigger={
              <Button variant="outline" size="sm">
                Edit
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={isPending}
          >
            Delete
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function CategoryFormDialog({
  businessId,
  category,
  trigger,
}: {
  businessId: string;
  category?: Category;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [kind, setKind] = useState<"income" | "expense">(
    category?.kind ?? "expense"
  );
  const [color, setColor] = useState(category?.color ?? "#64748b");
  const [monthlyBudget, setMonthlyBudget] = useState(
    category?.monthlyBudget ?? ""
  );

  const isEditing = !!category;

  function handleSave() {
    startTransition(async () => {
      try {
        if (isEditing) {
          await updateCategory(category.id, {
            name,
            color,
            monthlyBudget: monthlyBudget || null,
          });
        } else {
          await createCategory(businessId, {
            name,
            kind,
            color,
            monthlyBudget: monthlyBudget || null,
          });
        }
        setOpen(false);
        if (!isEditing) {
          setName("");
          setColor("#64748b");
          setMonthlyBudget("");
        }
        router.refresh();
        toast.success(isEditing ? "Category updated." : "Category added.");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Couldn't save category."
        );
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>
            Categories help you group income and expenses for this business.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium" htmlFor="category-name">
              Name
            </label>
            <Input
              id="category-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="e.g. Office Supplies"
            />
          </div>
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="category-kind">
                Kind
              </label>
              <Select
                value={kind}
                onValueChange={(v) => setKind(v as "income" | "expense")}
                disabled={isEditing}
              >
                <SelectTrigger id="category-kind" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="category-color">
                Color
              </label>
              <input
                id="category-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded-md border md:h-9"
              />
            </div>
          </div>
          {kind === "expense" && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="category-budget">
                Monthly budget (optional)
              </label>
              <Input
                id="category-budget"
                inputMode="decimal"
                placeholder="e.g. 5000.00"
                value={monthlyBudget ?? ""}
                onChange={(e) => setMonthlyBudget(e.target.value)}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={isPending || !name.trim()}>
            {isEditing ? "Save" : "Add category"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
