import React from "react";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { listPublicGalleries } from "@/lib/galleries";
import { listPublicPackages } from "@/lib/studio-content";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, galleries, packages] = await Promise.all([
    getStudioSettings(),
    listPublicGalleries(),
    listPublicPackages(),
  ]);

  return (
    <PortfolioView
      settings={settings}
      galleries={galleries}
      packages={packages}
    />
  );
}
