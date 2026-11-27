import type { Metadata } from "next";
import { getContactInputAdmin } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Contact details" };

export default async function AdminSettingsPage() {
  const value = await getContactInputAdmin();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Contact details"
        text="Update the phone numbers, emails, address and map used across the website."
      />
      <SettingsForm value={value} />
    </div>
  );
}
