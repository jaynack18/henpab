import React from "react";
import { redirect } from "next/navigation";
import { AdminPackagesClient } from "@/components/admin/AdminPackagesClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { listAllPackagesAdmin } from "@/lib/studio-content";
import { getStudioSettings, isSupabaseConfigured } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const configured = isSupabaseConfigured();
  const [settings, driveStatus, packages] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    listAllPackagesAdmin().catch(() => []),
  ]);

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <AdminPackagesClient
        initialPackages={packages}
        supabaseConfigured={configured}
      />
    </AdminShell>
  );
}
