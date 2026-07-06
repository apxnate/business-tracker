import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getActiveBusiness, getUserBusinesses } from "@/lib/business/queries";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const businesses = await getUserBusinesses();

  if (businesses.length === 0) {
    redirect("/onboarding");
  }

  const activeBusiness = await getActiveBusiness();

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader
        businesses={businesses}
        activeBusinessId={activeBusiness?.id ?? null}
      />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
