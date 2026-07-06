import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      actionLabel="Manage Businesses"
      actionHref="/settings/businesses"
      icon={Settings}
    />
  );
}
