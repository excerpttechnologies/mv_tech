import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPublicSectionSettingsAdmin } from "@/lib/settings";
import PublicSectionToggle from "@/components/admin/PublicSectionToggle";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Section Visibility" };

export default async function AdminSectionVisibilityPage() {
  const settings = await getPublicSectionSettingsAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Section Visibility"
        text="Manage visibility of all website sections from one place."
        actions={
          <a href="/" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View page
          </a>
        }
      />
      <div className="space-y-4">
        <PublicSectionToggle
          section="innovation"
          label="Innovation"
          description="Control the visibility of the public Innovation page."
          enabled={settings.innovationEnabled}
        />
        <PublicSectionToggle
          section="industry"
          label="Industry &amp; Clients"
          description="Control the visibility of the public Industry &amp; Clients page."
          enabled={settings.industryEnabled}
        />
        <PublicSectionToggle
          section="career"
          label="Career"
          description="Control the visibility of the public Career page."
          enabled={settings.careerEnabled}
        />
      </div>
    </div>
  );
}
