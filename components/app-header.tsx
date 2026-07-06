import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BusinessSwitcher } from "@/components/business/business-switcher";
import type { Business } from "@/lib/db/schema";

export function AppHeader({
  businesses,
  activeBusinessId,
}: {
  businesses: Business[];
  activeBusinessId: string | null;
}) {
  return (
    <header className="flex h-16 items-center justify-between border-b px-6">
      <Link href="/" className="font-semibold tracking-tight">
        Business Tracker
      </Link>
      <div className="flex items-center gap-3">
        <BusinessSwitcher
          businesses={businesses}
          activeBusinessId={activeBusinessId}
        />
        <Button variant="ghost" size="icon" asChild>
          <Link href="/settings/businesses" aria-label="Business settings">
            <Settings className="size-4" />
          </Link>
        </Button>
        <UserButton />
      </div>
    </header>
  );
}
