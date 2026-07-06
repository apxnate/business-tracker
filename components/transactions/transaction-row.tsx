"use client";

import { useRef, useState } from "react";
import { MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { getCategoryIcon } from "@/lib/transactions/category-icons";
import { formatSignedCurrency } from "@/lib/transactions/format";
import { cn } from "@/lib/utils";
import type { TransactionListItem } from "@/lib/transactions/queries";

const LONG_PRESS_MS = 500;

export function TransactionRow({
  transaction,
  currency,
  onLongPress,
  onEdit,
  onDelete,
  pending,
}: {
  transaction: TransactionListItem;
  currency: string;
  onLongPress: (transaction: TransactionListItem) => void;
  onEdit: (transaction: TransactionListItem) => void;
  onDelete: (transaction: TransactionListItem) => void;
  pending?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPressed(false);
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (e.pointerType !== "touch" || pending) return;
    setPressed(true);
    timerRef.current = setTimeout(() => {
      setPressed(false);
      onLongPress(transaction);
    }, LONG_PRESS_MS);
  }

  const Icon = getCategoryIcon(
    transaction.category.name,
    transaction.category.kind
  );

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={clearTimer}
      onPointerLeave={clearTimer}
      onPointerCancel={clearTimer}
      className={cn(
        "flex items-center gap-3 px-4 py-3 transition-transform select-none md:px-6",
        pressed && "scale-[0.98] bg-accent",
        pending && "opacity-60"
      )}
    >
      <div
        className="flex size-10 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `${transaction.category.color}1f` }}
      >
        <Icon
          className="size-5"
          style={{ color: transaction.category.color }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {transaction.description || transaction.category.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {transaction.category.name}
          {transaction.customer && ` · ${transaction.customer.name}`}
          {transaction.product && ` · ${transaction.product.name}`}
        </p>
      </div>

      <span
        className={cn(
          "shrink-0 text-sm font-semibold tabular-nums",
          transaction.kind === "income" &&
            "text-emerald-600 dark:text-emerald-400"
        )}
      >
        {formatSignedCurrency(transaction.amount, transaction.kind, currency)}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-9 shrink-0 md:inline-flex"
            aria-label="Transaction actions"
            disabled={pending}
          >
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onEdit(transaction)}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => onDelete(transaction)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
