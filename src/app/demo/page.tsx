import React from "react";
import type { Metadata } from "next";
import { GalleryView } from "@/components/gallery/GalleryView";
import { DEMO_GALLERY } from "@/lib/demo-data";
import { getStudioSettings } from "@/lib/supabase-admin";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStudioSettings();
  return {
    title: `${DEMO_GALLERY.title} | ${settings.studio_name_en}`,
    description: DEMO_GALLERY.subtitle || settings.tagline_en,
    openGraph: {
      title: DEMO_GALLERY.title,
      description: `${settings.studio_name_th} — ${settings.studio_name_en}`,
      images: DEMO_GALLERY.cover_url ? [DEMO_GALLERY.cover_url] : [],
    },
  };
}

export default async function DemoGalleryPage() {
  const settings = await getStudioSettings();
  return <GalleryView gallery={DEMO_GALLERY} settings={settings} isDemo />;
}
