import { NextRequest, NextResponse } from "next/server";
import { fetchDriveThumbnail, getValidAccessToken } from "@/lib/google-drive";
import { parseHeroSlides } from "@/lib/hero-slides";
import { getStudioSettings } from "@/lib/supabase-admin";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  const variant = request.nextUrl.searchParams.get("variant") === "thumb" ? "thumb" : "view";

  const settings = await getStudioSettings();
  const slides = parseHeroSlides(settings.hero_image_url);
  const allowed = slides.some((s) => s.type === "drive" && s.fileId === fileId);

  if (!allowed) {
    return NextResponse.json({ error: "Hero image not found" }, { status: 404 });
  }

  try {
    const token = await getValidAccessToken();
    const maxSize = variant === "thumb" ? 560 : 1600;
    const upstream = await fetchDriveThumbnail(fileId, maxSize, token);

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Failed to fetch hero media (${upstream.status})` },
        { status: 502 }
      );
    }

    const headers = new Headers();
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "image/jpeg");
    const contentLength = upstream.headers.get("Content-Length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }
    headers.set(
      "Cache-Control",
      "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000, immutable"
    );

    return new NextResponse(upstream.body, { status: 200, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Hero media proxy error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
