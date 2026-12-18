import { DEFAULT_STARTER_PACKAGES } from "@/lib/studio-content-defaults";
import {
  getStudioSettings,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase-admin";
import type { ContactMessage, PhotoPackage } from "@/lib/types";

function normalizePackageRow(raw: Record<string, unknown>): PhotoPackage {
  return {
    id: String(raw.id),
    category: (raw.category as PhotoPackage["category"]) || "wedding",
    title: String(raw.title || ""),
    price_label: String(raw.price_label || ""),
    duration_label: String(raw.duration_label || ""),
    description: String(raw.description || ""),
    features: Array.isArray(raw.features)
      ? (raw.features as unknown[]).map((f) => String(f)).filter(Boolean)
      : [],
    sample_photos: Array.isArray(raw.sample_photos)
      ? (raw.sample_photos as PhotoPackage["sample_photos"])
      : [],
    is_featured: Boolean(raw.is_featured),
    is_published: raw.is_published !== false,
    sort_order: typeof raw.sort_order === "number" ? raw.sort_order : 0,
    created_at: String(raw.created_at || new Date().toISOString()),
    updated_at: String(raw.updated_at || new Date().toISOString()),
  };
}

export async function listPublicPackages(): Promise<PhotoPackage[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_STARTER_PACKAGES;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("photo_packages")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) {
      return DEFAULT_STARTER_PACKAGES;
    }
    return (data as Record<string, unknown>[]).map(normalizePackageRow);
  } catch {
    return DEFAULT_STARTER_PACKAGES;
  }
}

export async function listAllPackagesAdmin(): Promise<PhotoPackage[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("photo_packages")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return ((data || []) as Record<string, unknown>[]).map(normalizePackageRow);
}

export async function listContactMessagesAdmin(): Promise<ContactMessage[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) {
    throw new Error(error.message);
  }
  return (data || []) as ContactMessage[];
}

export async function countUnreadContactMessages(): Promise<number> {
  if (!isSupabaseConfigured()) {
    return 0;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { count, error } = await supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false);

    if (error) return 0;
    return count || 0;
  } catch {
    return 0;
  }
}

export async function isStudioDriveFileWhitelisted(
  fileId: string
): Promise<boolean> {
  const cleanId = fileId.trim();
  if (!cleanId) return false;

  const settings = await getStudioSettings();
  if (
    settings.about_portrait?.type === "drive" &&
    settings.about_portrait.fileId === cleanId
  ) {
    return true;
  }

  if (!isSupabaseConfigured()) return false;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("photo_packages")
      .select("sample_photos");
    if (error || !data) return false;

    for (const row of data as Array<{ sample_photos?: unknown }>) {
      if (!Array.isArray(row.sample_photos)) continue;
      for (const item of row.sample_photos) {
        if (
          item &&
          typeof item === "object" &&
          (item as { type?: string }).type === "drive" &&
          (item as { fileId?: string }).fileId === cleanId
        ) {
          return true;
        }
      }
    }
  } catch {
    return false;
  }
  return false;
}
