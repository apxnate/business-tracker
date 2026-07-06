import { Users } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function CustomersPage() {
  return (
    <PlaceholderPage
      title="Customers"
      actionLabel="New Customer"
      icon={Users}
    />
  );
}
