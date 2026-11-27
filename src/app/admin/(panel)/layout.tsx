import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { isDbConfigured, reportDbError } from "@/lib/db";
import { careerCounts } from "@/lib/careers";
import { enquiryCounts } from "@/lib/enquiries";
import AdminShell from "@/components/admin/AdminShell";
import { Notice } from "@/components/admin/ui";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const email = await requireAdmin();

  let counts = { newApplications: 0, unreadEnquiries: 0 };
  let dbError = "";
  if (!isDbConfigured()) {
    dbError = "MONGODB_URI is not set in your .env file. Add it and restart the server to manage content.";
  } else {
    try {
      const [c, e] = await Promise.all([careerCounts(), enquiryCounts()]);
      counts = { newApplications: c.newApplications, unreadEnquiries: e.unread };
    } catch (err) {
      reportDbError("admin", err);
      dbError = "Could not connect to MongoDB. Check MONGODB_URI in your .env file and that the database is running.";
    }
  }

  return (
    <AdminShell email={email} counts={counts}>
      {dbError ? <Notice tone="red">{dbError}</Notice> : children}
    </AdminShell>
  );
}
