import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationCardView } from "@/components/invitation/InvitationCardView";
import { getAdminSession } from "@/lib/auth";
import {
  getInvitationBySlug,
  getInvitationMediaUrl,
  listPublicGuestbook,
  toPublicInvitationView,
} from "@/lib/invitations";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [invitation, settings] = await Promise.all([
    getInvitationBySlug(slug),
    getStudioSettings(),
  ]);

  if (!invitation || !invitation.is_published) {
    return {
      title: `${settings.studio_name_th} — ${settings.studio_name_en}`,
    };
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
  const coverRel = getInvitationMediaUrl(invitation.slug, invitation.cover_image, "og");
  const ogImages = coverRel
    ? [coverRel.startsWith("http") ? coverRel : `${baseUrl}${coverRel}`]
    : [];

  return {
    title: `${invitation.title} | ${settings.studio_name_en}`,
    description:
      invitation.subtitle ||
      invitation.greeting_text ||
      `${settings.studio_name_th} — ${settings.studio_name_en}`,
    openGraph: {
      title: invitation.title,
      description:
        invitation.subtitle ||
        invitation.greeting_text ||
        `${settings.studio_name_th} — ${settings.studio_name_en}`,
      images: ogImages,
    },
  };
}

export default async function PublicInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const { slug } = await params;
  const { to } = await searchParams;

  const [invitation, settings, adminSession] = await Promise.all([
    getInvitationBySlug(slug),
    getStudioSettings(),
    getAdminSession(),
  ]);

  if (!invitation) {
    notFound();
  }
  if (!invitation.is_published && !adminSession) {
    notFound();
  }

  const guestbook = invitation.guestbook_enabled
    ? await listPublicGuestbook(invitation.id)
    : [];

  return (
    <InvitationCardView
      invitation={toPublicInvitationView(invitation)}
      initialGuestbook={guestbook}
      settings={settings}
      guestTo={to?.trim() || null}
    />
  );
}
