import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, driveStatus] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
  ]);

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <SettingsForm initialSettings={settings} driveStatus={driveStatus} />
    </AdminShell>
  );
}
