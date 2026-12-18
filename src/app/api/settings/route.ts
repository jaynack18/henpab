import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { serializeHeroSlides } from "@/lib/hero-slides";
import { getStudioSettings, getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const mediaItemSchema = z.object({
  type: z.enum(["drive", "url"]),
  fileId: z.string().max(200).optional(),
  gallerySlug: z.string().max(200).optional(),
  filename: z.string().max(300).optional(),
  url: z.string().max(1000).optional(),
});

const aboutStatSchema = z.object({
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(80),
});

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
  about_name: z.string().max(200).nullable().optional(),
  about_role: z.string().max(200).nullable().optional(),
  about_bio: z.string().max(3000).nullable().optional(),
  about_portrait: mediaItemSchema.nullable().optional(),
  about_stats: z.array(aboutStatSchema).max(10).optional(),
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

    const corePayload = {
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
      updated_at: new Date().toISOString(),
    };

    const fullPayload: Record<string, unknown> = { ...corePayload };
    if (parsed.data.about_name !== undefined) {
      fullPayload.about_name = emptyToNull(parsed.data.about_name);
    }
    if (parsed.data.about_role !== undefined) {
      fullPayload.about_role = emptyToNull(parsed.data.about_role);
    }
    if (parsed.data.about_bio !== undefined) {
      fullPayload.about_bio = emptyToNull(parsed.data.about_bio);
    }
    if (parsed.data.about_portrait !== undefined) {
      fullPayload.about_portrait = parsed.data.about_portrait;
    }
    if (parsed.data.about_stats !== undefined) {
      fullPayload.about_stats = parsed.data.about_stats.map((s) => ({
        label: s.label.trim(),
        value: s.value.trim(),
      }));
    }

    const supabase = getSupabaseAdmin();
    let { data, error } = await supabase
      .from("studio_settings")
      .upsert(fullPayload)
      .select("*")
      .single();

    if (error && /about_/i.test(error.message || "")) {
      // Fallback if migration 0003 columns have not been applied yet
      const fallback = await supabase
        .from("studio_settings")
        .upsert(corePayload)
        .select("*")
        .single();
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ settings: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
