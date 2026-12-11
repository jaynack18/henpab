import React from "react";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { listAllGalleriesAdmin } from "@/lib/galleries";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, driveStatus, galleries] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    listAllGalleriesAdmin(),
  ]);

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <AdminDashboardClient initialGalleries={galleries} />
    </AdminShell>
  );
}
