import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { InvitationForm } from "@/components/admin/InvitationForm";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { listAllGalleriesAdmin } from "@/lib/galleries";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function NewInvitationPage() {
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
      <InvitationForm mode="create" galleries={galleries} />
    </AdminShell>
  );
}
