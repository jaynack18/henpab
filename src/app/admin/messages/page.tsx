import React from "react";
import { redirect } from "next/navigation";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { listContactMessagesAdmin } from "@/lib/studio-content";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, driveStatus, messages] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    listContactMessagesAdmin().catch(() => []),
  ]);

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <AdminMessagesClient initialMessages={messages} />
    </AdminShell>
  );
}
