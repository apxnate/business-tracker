"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { TransactionRow } from "./transaction-row";
import { TransactionFormModal } from "./transaction-form-modal";
import { createCustomer } from "@/lib/customers/actions";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactionsPage,
  fetchTransactionTotals,
  updateTransaction,
} from "@/lib/transactions/actions";
import type { TransactionListItem } from "@/lib/transactions/queries";
import {
  DEFAULT_FILTERS,
  resolveDateRange,
  type KindFilter,
  type DateRangeOption,
  type TransactionFilters,
} from "@/lib/transactions/constants";
import { formatCurrency, formatGroupLabel } from "@/lib/transactions/format";
import type { TransactionFormValues } from "@/lib/transactions/schema";
import type { Category } from "@/lib/db/schema";

type Totals = { income: number; expense: number; net: number };
type CustomerOption = { id: string; name: string };
type ProductOption = { id: string; name: string };

function matchesFilters(
  item: TransactionListItem,
  filters: TransactionFilters
): boolean {
  if (filters.kind !== "all" && item.kind !== filters.kind) return false;
  if (filters.categoryId !== "all" && item.category.id !== filters.categoryId) {
    return false;
  }
  const { from, to } = resolveDateRange(filters);
  if (from && item.date < from) return false;
  if (to && item.date > to) return false;
  return true;
}

function sortTransactions(items: TransactionListItem[]) {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function applyDelta(
  totals: Totals,
  kind: "income" | "expense",
  amount: string,
  sign: 1 | -1
): Totals {
  const delta = sign * parseFloat(amount);
  const income = kind === "income" ? totals.income + delta : totals.income;
  const expense = kind === "expense" ? totals.expense + delta : totals.expense;
  return { income, expense, net: income - expense };
}

export function TransactionsView({
  initialTransactions,
  initialHasMore,
  initialTotals,
  categories,
  customers: initialCustomers,
  products,
  currency,
}: {
  initialTransactions: TransactionListItem[];
  initialHasMore: boolean;
  initialTotals: Totals;
  categories: Category[];
  customers: CustomerOption[];
  products: ProductOption[];
  currency: string;
}) {
  const [customers, setCustomers] = useState<CustomerOption[]>(initialCustomers);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [transactions, setTransactions] =
    useState<TransactionListItem[]>(initialTransactions);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [totals, setTotals] = useState<Totals>(initialTotals);
  const [isFiltering, startFiltering] = useTransition();
  const [isLoadingMore, startLoadingMore] = useTransition();

  const [formState, setFormState] = useState<{
    mode: "closed" | "add" | "edit";
    transaction?: TransactionListItem;
  }>({ mode: "closed" });
  const [actionsTarget, setActionsTarget] =
    useState<TransactionListItem | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<TransactionListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    startFiltering(async () => {
      const [page, freshTotals] = await Promise.all([
        fetchTransactionsPage(filters, 0),
        fetchTransactionTotals(filters),
      ]);
      setTransactions(page.rows);
      setHasMore(page.hasMore);
      setTotals(freshTotals);
    });
  }, [filters]);

  const groups = useMemo(() => {
    const result: { date: string; label: string; items: TransactionListItem[] }[] =
      [];
    for (const item of transactions) {
      const last = result[result.length - 1];
      if (last && last.date === item.date) {
        last.items.push(item);
      } else {
        result.push({
          date: item.date,
          label: formatGroupLabel(item.date),
          items: [item],
        });
      }
    }
    return result;
  }, [transactions]);

  function loadMore() {
    startLoadingMore(async () => {
      const page = await fetchTransactionsPage(filters, transactions.length);
      setTransactions((prev) => [...prev, ...page.rows]);
      setHasMore(page.hasMore);
    });
  }

  async function handleCreate(values: TransactionFormValues) {
    const category = categories.find((c) => c.id === values.categoryId);
    if (!category) throw new Error("Category not found.");
    const customer = values.customerId
      ? (customers.find((c) => c.id === values.customerId) ?? null)
      : null;
    const product = values.productId
      ? (products.find((p) => p.id === values.productId) ?? null)
      : null;

    const optimistic: TransactionListItem = {
      id: `temp-${crypto.randomUUID()}`,
      kind: values.kind,
      amount: values.amount,
      description: values.description || null,
      date: values.date,
      createdAt: new Date(),
      category: {
        id: category.id,
        name: category.name,
        color: category.color,
        kind: category.kind,
      },
      customer,
      product,
    };

    const visible = matchesFilters(optimistic, filters);
    if (visible) {
      setTransactions((prev) => sortTransactions([optimistic, ...prev]));
      setTotals((prev) => applyDelta(prev, optimistic.kind, optimistic.amount, 1));
    }

    try {
      const created = await createTransaction(values);
      if (visible) {
        setTransactions((prev) =>
          prev.map((t) => (t.id === optimistic.id ? created : t))
        );
      }
      toast.success("Transaction added.");
    } catch (error) {
      if (visible) {
        setTransactions((prev) => prev.filter((t) => t.id !== optimistic.id));
        setTotals((prev) =>
          applyDelta(prev, optimistic.kind, optimistic.amount, -1)
        );
      }
      toast.error(
        error instanceof Error ? error.message : "Couldn't add transaction."
      );
      throw error;
    }
  }

  async function handleUpdate(
    original: TransactionListItem,
    values: TransactionFormValues
  ) {
    const category = categories.find((c) => c.id === values.categoryId);
    if (!category) throw new Error("Category not found.");
    const customer = values.customerId
      ? (customers.find((c) => c.id === values.customerId) ?? null)
      : null;
    const product = values.productId
      ? (products.find((p) => p.id === values.productId) ?? null)
      : null;

    const updated: TransactionListItem = {
      ...original,
      kind: values.kind,
      amount: values.amount,
      description: values.description || null,
      date: values.date,
      category: {
        id: category.id,
        name: category.name,
        color: category.color,
        kind: category.kind,
      },
      customer,
      product,
    };

    const stillVisible = matchesFilters(updated, filters);
    const index = transactions.findIndex((t) => t.id === original.id);

    setTransactions((prev) => {
      const withoutOriginal = prev.filter((t) => t.id !== original.id);
      return stillVisible
        ? sortTransactions([updated, ...withoutOriginal])
        : withoutOriginal;
    });
    setTotals((prev) => {
      const withoutOld = applyDelta(prev, original.kind, original.amount, -1);
      return stillVisible
        ? applyDelta(withoutOld, updated.kind, updated.amount, 1)
        : withoutOld;
    });

    try {
      const saved = await updateTransaction(original.id, values);
      if (stillVisible) {
        setTransactions((prev) =>
          prev.map((t) => (t.id === updated.id ? saved : t))
        );
      }
      toast.success("Transaction updated.");
    } catch (error) {
      setTransactions((prev) => {
        const withoutUpdated = prev.filter((t) => t.id !== updated.id);
        const restored = [...withoutUpdated];
        restored.splice(Math.min(index, restored.length), 0, original);
        return sortTransactions(restored);
      });
      setTotals((prev) => {
        const withoutNew = stillVisible
          ? applyDelta(prev, updated.kind, updated.amount, -1)
          : prev;
        return applyDelta(withoutNew, original.kind, original.amount, 1);
      });
      toast.error(
        error instanceof Error ? error.message : "Couldn't update transaction."
      );
      throw error;
    }
  }

  async function handleDelete(target: TransactionListItem) {
    const index = transactions.findIndex((t) => t.id === target.id);
    setIsDeleting(true);
    setTransactions((prev) => prev.filter((t) => t.id !== target.id));
    setTotals((prev) => applyDelta(prev, target.kind, target.amount, -1));

    try {
      await deleteTransaction(target.id);
      toast.success("Transaction deleted.");
      setDeleteTarget(null);
    } catch (error) {
      setTransactions((prev) => {
        const restored = [...prev];
        restored.splice(Math.min(index, restored.length), 0, target);
        return sortTransactions(restored);
      });
      setTotals((prev) => applyDelta(prev, target.kind, target.amount, 1));
      toast.error(
        error instanceof Error ? error.message : "Couldn't delete transaction."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function openAdd() {
    setFormState({ mode: "add" });
  }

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

  return (
    <>
      <PageHeader title="Sales" actionLabel="New Sale" onAction={openAdd} />

      <div className="flex flex-col gap-3 border-b px-4 py-3 md:px-6">
        <Tabs
          value={filters.kind}
          onValueChange={(v) =>
            setFilters((prev) => ({ ...prev, kind: v as KindFilter }))
          }
        >
          <TabsList className="h-11 w-full md:h-9">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="income">Income</TabsTrigger>
            <TabsTrigger value="expense">Expense</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap gap-2">
          <Select
            value={filters.range}
            onValueChange={(v) =>
              setFilters((prev) => ({ ...prev, range: v as DateRangeOption }))
            }
          >
            <SelectTrigger className="h-11 flex-1 md:h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This week</SelectItem>
              <SelectItem value="month">This month</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.categoryId}
            onValueChange={(v) =>
              setFilters((prev) => ({ ...prev, categoryId: v }))
            }
          >
            <SelectTrigger className="h-11 flex-1 md:h-9">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filters.range === "custom" && (
          <div className="flex gap-2">
            <Input
              type="date"
              className="h-11 flex-1 md:h-9"
              value={filters.from ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, from: e.target.value }))
              }
            />
            <Input
              type="date"
              className="h-11 flex-1 md:h-9"
              value={filters.to ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, to: e.target.value }))
              }
            />
          </div>
        )}
      </div>

      <div className="border-b px-4 py-4 md:px-6">
        <p className="text-xs text-muted-foreground">Total for this view</p>
        <p
          className={`text-2xl font-semibold tabular-nums ${
            totals.net >= 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-destructive"
          }`}
        >
          {totals.net >= 0 ? "+" : "-"}
          {formatCurrency(Math.abs(totals.net), currency)}
        </p>
        <p className="text-xs text-muted-foreground">
          Income {formatCurrency(totals.income, currency)} · Expenses{" "}
          {formatCurrency(totals.expense, currency)}
        </p>
      </div>

      <div className={isFiltering ? "opacity-60" : undefined}>
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <p className="text-muted-foreground">
              No transactions match these filters.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.date}>
              <div className="bg-muted/50 px-4 py-1.5 text-xs font-medium text-muted-foreground md:px-6">
                {group.label}
              </div>
              <div className="divide-y">
                {group.items.map((item) => (
                  <TransactionRow
                    key={item.id}
                    transaction={item}
                    currency={currency}
                    pending={item.id.startsWith("temp-")}
                    onLongPress={setActionsTarget}
                    onEdit={(t) => setFormState({ mode: "edit", transaction: t })}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </div>
            </div>
          ))
        )}

        {hasMore && (
          <div className="flex justify-center py-6">
            <Button
              variant="outline"
              onClick={loadMore}
              disabled={isLoadingMore}
            >
              {isLoadingMore ? "Loading..." : "Load more"}
            </Button>
          </div>
        )}
      </div>

      <Fab label="New Sale" onAction={openAdd} />

      <TransactionFormModal
        open={formState.mode !== "closed"}
        onOpenChange={(open) => !open && setFormState({ mode: "closed" })}
        title={formState.mode === "edit" ? "Edit transaction" : "Add transaction"}
        categories={categories}
        customers={customers}
        products={products}
        onCreateCustomer={handleCreateCustomer}
        defaultValues={
          formState.transaction
            ? {
                kind: formState.transaction.kind,
                amount: formState.transaction.amount,
                categoryId: formState.transaction.category.id,
                description: formState.transaction.description ?? "",
                date: formState.transaction.date,
                customerId: formState.transaction.customer?.id ?? null,
                productId: formState.transaction.product?.id ?? null,
              }
            : undefined
        }
        onSubmit={(values) =>
          formState.mode === "edit" && formState.transaction
            ? handleUpdate(formState.transaction, values)
            : handleCreate(values)
        }
      />

      <Sheet
        open={!!actionsTarget}
        onOpenChange={(open) => !open && setActionsTarget(null)}
      >
        <SheetContent side="bottom" className="md:hidden">
          <SheetHeader>
            <SheetTitle>
              {actionsTarget?.description || actionsTarget?.category.name}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Edit or delete this transaction
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4 pb-4">
            <Button
              variant="outline"
              className="h-11 justify-start"
              onClick={() => {
                if (actionsTarget) {
                  setFormState({ mode: "edit", transaction: actionsTarget });
                }
                setActionsTarget(null);
              }}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              className="h-11 justify-start text-destructive hover:text-destructive"
              onClick={() => {
                setDeleteTarget(actionsTarget);
                setActionsTarget(null);
              }}
            >
              Delete
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete transaction?</DialogTitle>
            <DialogDescription>
              This permanently deletes{" "}
              {deleteTarget
                ? formatCurrency(deleteTarget.amount, currency)
                : "this transaction"}
              . This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
