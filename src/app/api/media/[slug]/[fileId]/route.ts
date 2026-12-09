import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasGalleryAccess } from "@/lib/auth";
import { getGalleryRowBySlug, isGalleryExpired } from "@/lib/galleries";
import {
  fetchDriveOriginalStream,
  fetchDriveThumbnail,
  getValidAccessToken,
} from "@/lib/google-drive";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

type Variant = "thumb" | "view" | "og" | "original";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string; fileId: string }> }
) {
  const { slug, fileId } = await context.params;
  const variantParam = request.nextUrl.searchParams.get("variant") || "view";
  const variant: Variant =
    variantParam === "thumb" ||
    variantParam === "view" ||
    variantParam === "og" ||
    variantParam === "original"
      ? variantParam
      : "view";

  const gallery = await getGalleryRowBySlug(slug);
  if (!gallery) {
    return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
  }

  const adminSession = await getAdminSession();
  const isAdmin = Boolean(adminSession);

  if (!isAdmin && isGalleryExpired(gallery.expires_at)) {
    return NextResponse.json({ error: "Gallery expired" }, { status: 410 });
  }

  const isPasswordProtected = Boolean(gallery.password_hash);
  if (isPasswordProtected && !isAdmin) {
    const unlocked = await hasGalleryAccess(slug, gallery.password_hash);
    if (!unlocked) {
      return NextResponse.json({ error: "Password required" }, { status: 403 });
    }
  }

  if (variant === "original" && !gallery.allow_download && !isAdmin) {
    return NextResponse.json({ error: "Downloads are disabled for this gallery" }, { status: 403 });
  }

  // Verify the requested fileId actually belongs to this gallery
  const supabase = getSupabaseAdmin();
  const { data: photoRow } = await supabase
    .from("gallery_photos")
    .select("drive_file_id, filename, mime_type")
    .eq("gallery_id", gallery.id)
    .eq("drive_file_id", fileId)
    .maybeSingle();

  const isCover = gallery.cover_photo_file_id === fileId;
  if (!photoRow && !isCover) {
    return NextResponse.json({ error: "File does not belong to this gallery" }, { status: 404 });
  }

  try {
    const token = await getValidAccessToken();
    const upstream =
      variant === "original"
        ? await fetchDriveOriginalStream(fileId, token)
        : await fetchDriveThumbnail(
            fileId,
            variant === "thumb" ? 800 : variant === "og" ? 1200 : 2048,
            token
          );

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Failed to fetch media (${upstream.status})` },
        { status: 502 }
      );
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      upstream.headers.get("Content-Type") || photoRow?.mime_type || "image/jpeg"
    );

    const contentLength = upstream.headers.get("Content-Length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    if (variant === "original") {
      const filename = photoRow?.filename || `${slug}-${fileId}.jpg`;
      headers.set(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`
      );
      headers.set("Cache-Control", "no-store");
    } else if (isPasswordProtected) {
      headers.set("Cache-Control", "private, max-age=3600");
    } else {
      headers.set(
        "Cache-Control",
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
      );
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Media proxy error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
