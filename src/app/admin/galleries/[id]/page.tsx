import React from "react";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryForm } from "@/components/admin/GalleryForm";
import { getAdminIdleTimeoutMs, getAdminSession } from "@/lib/auth";
import { getGalleryDetailById } from "@/lib/galleries";
import { getOAuthConnectionSummary } from "@/lib/google-drive";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function EditGalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const [settings, driveStatus, gallery] = await Promise.all([
    getStudioSettings(),
    getOAuthConnectionSummary(),
    getGalleryDetailById(id),
  ]);

  if (!gallery) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      settings={settings}
      driveStatus={driveStatus}
      idleTimeoutMs={getAdminIdleTimeoutMs()}
    >
      <GalleryForm mode="edit" initialGallery={gallery} />
    </AdminShell>
  );
}
