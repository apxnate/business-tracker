import { UserButton } from "@clerk/nextjs";
import { BusinessSwitcher } from "@/components/business/business-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Business } from "@/lib/db/schema";

export function AppHeader({
  businesses,
  activeBusinessId,
}: {
  businesses: Business[];
  activeBusinessId: string | null;
}) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-end gap-2 border-b px-4 md:gap-3 md:px-6 print:hidden">
      <BusinessSwitcher
        businesses={businesses}
        activeBusinessId={activeBusinessId}
      />
      <ThemeToggle />
      <UserButton />
    </header>
  );
}
