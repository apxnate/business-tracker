import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BusinessesTable } from "@/components/business/businesses-table";
import { CategoriesManager } from "@/components/business/categories-manager";
import {
  getActiveBusiness,
  getBusinessCategories,
  getUserBusinesses,
} from "@/lib/business/queries";

export default async function BusinessesSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ businessId?: string }>;
}) {
  const { businessId: businessIdParam } = await searchParams;
  const [businesses, activeBusiness] = await Promise.all([
    getUserBusinesses(),
    getActiveBusiness(),
  ]);

  const selectedBusinessId =
    businesses.find((b) => b.id === businessIdParam)?.id ??
    activeBusiness?.id ??
    businesses[0].id;

  const categories = await getBusinessCategories(selectedBusinessId);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Manage businesses
        </h1>
        <p className="text-sm text-muted-foreground">
          Rename or delete businesses, and manage income and expense
          categories for each.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your businesses</CardTitle>
          <CardDescription>
            Everything you track lives under a business.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BusinessesTable businesses={businesses} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            Income and expense categories are scoped to a single business.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoriesManager
            businesses={businesses}
            selectedBusinessId={selectedBusinessId}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  );
}
