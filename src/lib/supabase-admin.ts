import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_ABOUT_PROFILE } from "@/lib/studio-content-defaults";
import type { StudioSettings } from "@/lib/types";

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  id: 1,
  studio_name_th: "เห็นภาพสตูดิโอ",
  studio_name_en: "HENPAB STUDIO",
  tagline_th: "บันทึกทุกช่วงเวลาสำคัญด้วยความตั้งใจ",
  tagline_en: "Timeless editorial photography & curated client galleries",
  logo_url: "/logo.png",
  hero_image_url:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80",
  about_name: DEFAULT_ABOUT_PROFILE.about_name,
  about_role: DEFAULT_ABOUT_PROFILE.about_role,
  about_bio: DEFAULT_ABOUT_PROFILE.about_bio,
  about_portrait: DEFAULT_ABOUT_PROFILE.about_portrait,
  about_stats: DEFAULT_ABOUT_PROFILE.about_stats,
  contact_line: null,
  contact_ig: null,
  contact_fb: null,
  contact_email: null,
  contact_phone: null,
  default_locale: "th",
  default_theme: "light",
};

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project") &&
      !key.includes("your-supabase")
  );
}

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a server-only Supabase admin client using the service role key.
 * Never import this module in client components.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase environment variables are not configured");
  }
  if (!cachedClient) {
    cachedClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }
  return cachedClient;
}

export async function getStudioSettings(): Promise<StudioSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_STUDIO_SETTINGS;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("studio_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) {
      return DEFAULT_STUDIO_SETTINGS;
    }
    const row = data as StudioSettings;
    return {
      ...row,
      logo_url: row.logo_url || "/logo.png",
      about_name: row.about_name ?? DEFAULT_ABOUT_PROFILE.about_name,
      about_role: row.about_role ?? DEFAULT_ABOUT_PROFILE.about_role,
      about_bio: row.about_bio ?? DEFAULT_ABOUT_PROFILE.about_bio,
      about_portrait: row.about_portrait ?? DEFAULT_ABOUT_PROFILE.about_portrait,
      about_stats:
        Array.isArray(row.about_stats) && row.about_stats.length > 0
          ? row.about_stats
          : DEFAULT_ABOUT_PROFILE.about_stats,
    };
  } catch {
    return DEFAULT_STUDIO_SETTINGS;
  }
}
