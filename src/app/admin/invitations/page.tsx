import React from "react";
import { redirect } from "next/navigation";
import { AdminInvitationsClient } from "@/components/admin/AdminInvitationsClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { listAllInvitationsAdmin } from "@/lib/invitations";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminInvitationsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, driveStatus, result] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    listAllInvitationsAdmin(),
  ]);

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <AdminInvitationsClient
        initialInvitations={result.invitations}
        tableMissing={result.tableMissing}
      />
    </AdminShell>
  );
}
