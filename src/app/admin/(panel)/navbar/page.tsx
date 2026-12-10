import type { Metadata } from "next";
import { getNavSettingsAdmin } from "@/lib/nav";
import NavMenuEditor from "@/components/admin/NavMenuEditor";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Navbar menus" };

export default async function AdminNavbarPage() {
  const items = await getNavSettingsAdmin();
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Navbar menus"
        text="Choose which menu items appear in the website's navbar (desktop header and mobile menu). All menus are shown by default — turn one off to hide it; turn it back on any time."
      />
      <NavMenuEditor items={items} />
    </div>
  );
}
