import React from "react";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { InvitationForm } from "@/components/admin/InvitationForm";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { listAllGalleriesAdmin } from "@/lib/galleries";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getInvitationById, listInvitationRsvps } from "@/lib/invitations";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function EditInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const [settings, driveStatus, galleries, invitation, rsvps] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    listAllGalleriesAdmin(),
    getInvitationById(id),
    listInvitationRsvps(id),
  ]);

  if (!invitation) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <InvitationForm
        mode="edit"
        galleries={galleries}
        initialInvitation={invitation}
        initialRsvps={rsvps}
      />
    </AdminShell>
  );
}
