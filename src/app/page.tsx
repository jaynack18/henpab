import React from "react";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { listPublicGalleries } from "@/lib/galleries";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, galleries] = await Promise.all([
    getStudioSettings(),
    listPublicGalleries(),
  ]);

  return <PortfolioView settings={settings} galleries={galleries} />;
}
