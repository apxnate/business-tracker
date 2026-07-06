"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setActiveBusiness } from "@/lib/business/actions";
import { BUSINESS_TYPE_LABELS } from "@/lib/business/constants";
import type { Business } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export function BusinessSwitcher({
  businesses,
  activeBusinessId,
}: {
  businesses: Business[];
  activeBusinessId: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const activeBusiness = businesses.find((b) => b.id === activeBusinessId);

  function handleSelect(businessId: string) {
    if (businessId === activeBusinessId) return;
    startTransition(async () => {
      await setActiveBusiness(businessId);
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="h-11 w-36 justify-between sm:w-48 md:h-9 md:w-56"
          disabled={isPending}
        >
          <span className="flex items-center gap-2 truncate">
            <Building2 className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {activeBusiness?.name ?? "Select business"}
            </span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {businesses.map((business) => (
          <DropdownMenuItem
            key={business.id}
            onSelect={() => handleSelect(business.id)}
            className="flex items-center justify-between gap-2"
          >
            <span className="flex flex-col truncate">
              <span className="truncate">{business.name}</span>
              <span className="text-xs text-muted-foreground">
                {BUSINESS_TYPE_LABELS[business.type]}
              </span>
            </span>
            <Check
              className={cn(
                "size-4 shrink-0",
                business.id === activeBusinessId ? "opacity-100" : "opacity-0"
              )}
            />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => router.push("/onboarding")}
          className="gap-2"
        >
          <Plus className="size-4" />
          Add business
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
