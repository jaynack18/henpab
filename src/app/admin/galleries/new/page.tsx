import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryForm } from "@/components/admin/GalleryForm";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function NewGalleryPage() {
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
      <GalleryForm mode="create" />
    </AdminShell>
  );
}
