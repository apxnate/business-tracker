"use client";

import Link from "next/link";
import { Plus, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function Fab({
  label,
  href,
  onAction,
  icon: Icon = Plus,
}: {
  label: string;
  href?: string;
  onAction?: () => void;
  icon?: LucideIcon;
}) {
  return (
    <div className="fixed right-4 bottom-20 z-30 md:hidden print:hidden">
      <Button
        size="icon"
        className="size-14 rounded-full shadow-lg"
        asChild={!!href}
        aria-label={label}
        onClick={
          onAction ??
          (href ? undefined : () => toast.message(`${label} is coming in Phase X.`))
        }
      >
        {href ? (
          <Link href={href}>
            <Icon className="size-6" />
          </Link>
        ) : (
          <Icon className="size-6" />
        )}
      </Button>
    </div>
  );
}
