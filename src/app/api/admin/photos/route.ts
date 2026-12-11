import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import type { AdminPhotoItem } from "@/lib/types";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ photos: [], total: 0, galleries: [] });
  }

  const galleryId = request.nextUrl.searchParams.get("galleryId") || "all";
  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  const offset = Math.max(0, Number(request.nextUrl.searchParams.get("offset") || "0") || 0);
  const limit = Math.min(
    100,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "48") || 48)
  );

  try {
    const supabase = getSupabaseAdmin();

    const { data: galleryRows, error: galErr } = await supabase
      .from("galleries")
      .select("id, slug, title, photo_count")
      .order("created_at", { ascending: false });

    if (galErr) {
      return NextResponse.json({ error: galErr.message }, { status: 500 });
    }

    const galleries = (galleryRows ?? []) as Array<{
      id: string;
      slug: string;
      title: string;
      photo_count: number;
    }>;

    const galleryMap = new Map(galleries.map((g) => [g.id, g]));

    let query = supabase
      .from("gallery_photos")
      .select("id, drive_file_id, filename, gallery_id, width, height", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (galleryId !== "all") {
      query = query.eq("gallery_id", galleryId);
    }
    if (q) {
      query = query.ilike("filename", `%${q}%`);
    }

    const { data: photoRows, count, error: photoErr } = await query.range(
      offset,
      offset + limit - 1
    );

    if (photoErr) {
      return NextResponse.json({ error: photoErr.message }, { status: 500 });
    }

    const photos: AdminPhotoItem[] = (photoRows ?? []).map((row) => {
      const gal = galleryMap.get(row.gallery_id);
      return {
        id: row.id,
        drive_file_id: row.drive_file_id,
        filename: row.filename,
        gallery_id: row.gallery_id,
        gallery_slug: gal?.slug || "",
        gallery_title: gal?.title || "",
        width: row.width,
        height: row.height,
      };
    });

    return NextResponse.json({
      photos,
      total: count ?? photos.length,
      galleries,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load photos";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
