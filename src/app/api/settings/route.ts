import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { serializeHeroSlides } from "@/lib/hero-slides";
import { getStudioSettings, getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const heroSlideSchema = z.object({
  type: z.enum(["drive", "url"]),
  fileId: z.string().max(200).optional(),
  gallerySlug: z.string().max(200).optional(),
  filename: z.string().max(300).optional(),
  url: z.string().max(1000).optional(),
});

const updateSettingsSchema = z.object({
  studio_name_th: z.string().min(1).max(120),
  studio_name_en: z.string().min(1).max(120),
  tagline_th: z.string().max(300).default(""),
  tagline_en: z.string().max(300).default(""),
  logo_url: z.string().max(500).nullable().optional(),
  hero_image_url: z.string().max(15000).nullable().optional(),
  hero_slides: z.array(heroSlideSchema).max(30).optional(),
  contact_line: z.string().max(300).nullable().optional(),
  contact_ig: z.string().max(300).nullable().optional(),
  contact_fb: z.string().max(300).nullable().optional(),
  contact_email: z.string().max(200).nullable().optional(),
  contact_phone: z.string().max(100).nullable().optional(),
  default_locale: z.enum(["th", "en"]),
  default_theme: z.enum(["light", "dark"]),
});

export async function GET() {
  const settings = await getStudioSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const emptyToNull = (val: string | null | undefined) => {
      const trimmed = val?.trim();
      return trimmed ? trimmed : null;
    };

    const heroImageValue =
      parsed.data.hero_slides !== undefined
        ? serializeHeroSlides(parsed.data.hero_slides)
        : emptyToNull(parsed.data.hero_image_url);

    const payload = {
      id: 1,
      studio_name_th: parsed.data.studio_name_th.trim(),
      studio_name_en: parsed.data.studio_name_en.trim(),
      tagline_th: parsed.data.tagline_th.trim(),
      tagline_en: parsed.data.tagline_en.trim(),
      logo_url: emptyToNull(parsed.data.logo_url),
      hero_image_url: heroImageValue,
      contact_line: emptyToNull(parsed.data.contact_line),
      contact_ig: emptyToNull(parsed.data.contact_ig),
      contact_fb: emptyToNull(parsed.data.contact_fb),
      contact_email: emptyToNull(parsed.data.contact_email),
      contact_phone: emptyToNull(parsed.data.contact_phone),
      default_locale: parsed.data.default_locale,
      default_theme: parsed.data.default_theme,
    };

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("studio_settings")
      .upsert(payload)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ settings: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
