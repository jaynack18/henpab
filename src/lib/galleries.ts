import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import type { GalleryDetail, GalleryPhoto, GallerySet, GallerySummary } from "@/lib/types";

interface RawGalleryRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  event_date: string | null;
  drive_folder_id: string;
  drive_folder_name: string;
  cover_photo_file_id: string | null;
  cover_focal_x: number;
  cover_focal_y: number;
  theme: "light" | "dark";
  is_public: boolean;
  allow_download: boolean;
  password_hash: string | null;
  expires_at: string | null;
  external_download_url: string | null;
  photo_count: number;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export function toGallerySummary(row: RawGalleryRow): GallerySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    event_date: row.event_date,
    drive_folder_id: row.drive_folder_id,
    drive_folder_name: row.drive_folder_name,
    cover_photo_file_id: row.cover_photo_file_id,
    cover_focal_x: row.cover_focal_x,
    cover_focal_y: row.cover_focal_y,
    theme: row.theme,
    is_public: row.is_public,
    allow_download: row.allow_download,
    has_password: Boolean(row.password_hash),
    expires_at: row.expires_at,
    external_download_url: row.external_download_url,
    photo_count: row.photo_count,
    last_synced_at: row.last_synced_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function isGalleryExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() < Date.now();
}

export async function listPublicGalleries(): Promise<GallerySummary[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("galleries")
      .select("*")
      .eq("is_public", true)
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return (data as RawGalleryRow[])
      .filter((row) => !isGalleryExpired(row.expires_at))
      .map(toGallerySummary);
  } catch {
    return [];
  }
}

export async function listAllGalleriesAdmin(): Promise<GallerySummary[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("galleries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error(error?.message || "Failed to list galleries");
  }
  return (data as RawGalleryRow[]).map(toGallerySummary);
}

export async function getGalleryRowBySlug(slug: string): Promise<RawGalleryRow | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("galleries")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as RawGalleryRow;
}

async function fetchAllGalleryPhotos(galleryId: string): Promise<GalleryPhoto[]> {
  const supabase = getSupabaseAdmin();
  const pageSize = 1000;
  const all: GalleryPhoto[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("gallery_photos")
      .select("*")
      .eq("gallery_id", galleryId)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error || !data || data.length === 0) break;
    all.push(...(data as GalleryPhoto[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return all;
}

export async function getGalleryDetailById(id: string): Promise<GalleryDetail | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();

  const { data: galRow, error } = await supabase
    .from("galleries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !galRow) return null;

  const [{ data: sets }, photos] = await Promise.all([
    supabase
      .from("gallery_sets")
      .select("*")
      .eq("gallery_id", id)
      .order("sort_order", { ascending: true }),
    fetchAllGalleryPhotos(id),
  ]);

  const summary = toGallerySummary(galRow as RawGalleryRow);
  return {
    ...summary,
    sets: (sets ?? []) as GallerySet[],
    photos,
  };
}

export async function getPublicGalleryDetailBySlug(
  slug: string
): Promise<GalleryDetail | null> {
  const row = await getGalleryRowBySlug(slug);
  if (!row) return null;

  const supabase = getSupabaseAdmin();
  const [{ data: sets }, photos] = await Promise.all([
    supabase
      .from("gallery_sets")
      .select("*")
      .eq("gallery_id", row.id)
      .order("sort_order", { ascending: true }),
    fetchAllGalleryPhotos(row.id),
  ]);

  const summary = toGallerySummary(row);
  return {
    ...summary,
    sets: (sets ?? []) as GallerySet[],
    photos,
  };
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
