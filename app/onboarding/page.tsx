import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateBusinessForm } from "@/components/business/create-business-form";
import { getUserBusinesses } from "@/lib/business/queries";

export default async function OnboardingPage() {
  const existingBusinesses = await getUserBusinesses();
  const isFirstBusiness = existingBusinesses.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>
            {isFirstBusiness ? "Create your first business" : "Add a business"}
          </CardTitle>
          <CardDescription>
            {isFirstBusiness
              ? "Tell us about your business to get started. We'll set up a few default categories for you."
              : "Set up another business to track separately from the rest."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateBusinessForm />
        </CardContent>
      </Card>
    </div>
  );
}
