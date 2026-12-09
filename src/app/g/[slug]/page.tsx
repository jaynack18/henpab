import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExpiredGate } from "@/components/gallery/ExpiredGate";
import { GalleryView } from "@/components/gallery/GalleryView";
import { PasswordGate } from "@/components/gallery/PasswordGate";
import { getAdminSession, hasGalleryAccess } from "@/lib/auth";
import {
  getGalleryRowBySlug,
  getPublicGalleryDetailBySlug,
  isGalleryExpired,
} from "@/lib/galleries";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [gallery, settings] = await Promise.all([
    getGalleryRowBySlug(slug),
    getStudioSettings(),
  ]);

  if (!gallery) {
    return {
      title: `${settings.studio_name_th} — ${settings.studio_name_en}`,
    };
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
  const ogImages =
    !gallery.password_hash && gallery.cover_photo_file_id
      ? [
          `${baseUrl}/api/media/${encodeURIComponent(
            gallery.slug
          )}/${encodeURIComponent(gallery.cover_photo_file_id)}?variant=og`,
        ]
      : [];

  return {
    title: `${gallery.title} | ${settings.studio_name_en}`,
    description:
      gallery.subtitle || `${settings.studio_name_th} — ${settings.studio_name_en}`,
    openGraph: {
      title: gallery.title,
      description:
        gallery.subtitle || `${settings.studio_name_th} — ${settings.studio_name_en}`,
      images: ogImages,
    },
  };
}

export default async function ClientGalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [row, settings, adminSession] = await Promise.all([
    getGalleryRowBySlug(slug),
    getStudioSettings(),
    getAdminSession(),
  ]);

  if (!row) {
    notFound();
  }

  const isAdmin = Boolean(adminSession);

  if (!isAdmin && isGalleryExpired(row.expires_at)) {
    return <ExpiredGate title={row.title} theme={row.theme} settings={settings} />;
  }

  if (row.password_hash && !isAdmin) {
    const unlocked = await hasGalleryAccess(slug, row.password_hash);
    if (!unlocked) {
      return (
        <PasswordGate
          slug={row.slug}
          title={row.title}
          subtitle={row.subtitle}
          coverUrl={null}
          theme={row.theme}
          settings={settings}
        />
      );
    }
  }

  const detail = await getPublicGalleryDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  return <GalleryView gallery={detail} settings={settings} />;
}
