"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PageHeader({
  title,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b px-4 md:px-6 print:hidden">
      <h1 className="truncate text-xl font-semibold tracking-tight md:text-2xl">
        {title}
      </h1>
      {actionLabel && (
        <Button
          className="hidden md:inline-flex"
          asChild={!!actionHref}
          onClick={
            onAction ??
            (actionHref
              ? undefined
              : () => toast.message(`${actionLabel} is coming in Phase X.`))
          }
        >
          {actionHref ? (
            <Link href={actionHref}>
              <Plus className="size-4" />
              {actionLabel}
            </Link>
          ) : (
            <>
              <Plus className="size-4" />
              {actionLabel}
            </>
          )}
        </Button>
      )}
    </div>
  );
}
