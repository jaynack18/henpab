import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { sanitizeSlug } from "@/lib/galleries";
import {
  generateRsvpAccessKey,
  listAllInvitationsAdmin,
} from "@/lib/invitations";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const mediaItemSchema = z.object({
  type: z.enum(["drive", "url"]),
  fileId: z.string().max(200).optional(),
  gallerySlug: z.string().max(200).optional(),
  filename: z.string().max(300).optional(),
  url: z.string().max(1000).optional(),
});

const scheduleItemSchema = z.object({
  time: z.string().min(1).max(60),
  title: z.string().min(1).max(200),
  detail: z.string().max(300).optional(),
  icon: z.string().max(40).optional(),
});

const dressCodeColorSchema = z.object({
  name: z.string().min(1).max(60),
  hex: z.string().regex(/^#[0-9a-fA-F]{3,8}$/),
});

export const invitationPayloadSchema = z.object({
  slug: z.string().min(1).max(120),
  event_type: z.enum(["wedding", "ordination", "graduation", "event"]).default("wedding"),
  template: z.enum(["minimal", "romantic", "dark"]).default("minimal"),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{3,8}$/).default("#8c7a5b"),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).nullable().optional(),
  hosts_text: z.string().max(500).nullable().optional(),
  greeting_text: z.string().max(2000).nullable().optional(),
  event_date: z.string().min(1),
  event_end_time: z.string().nullable().optional(),
  venue_name: z.string().max(250).nullable().optional(),
  venue_address: z.string().max(500).nullable().optional(),
  google_maps_url: z.string().max(1000).nullable().optional(),
  google_maps_embed_url: z.string().max(1500).nullable().optional(),
  cover_image: mediaItemSchema.nullable().optional(),
  gallery_photos: z.array(mediaItemSchema).max(24).default([]),
  linked_gallery_slug: z.string().max(150).nullable().optional(),
  schedule_items: z.array(scheduleItemSchema).max(20).default([]),
  dress_code_note: z.string().max(300).nullable().optional(),
  dress_code_colors: z.array(dressCodeColorSchema).max(10).default([]),
  rsvp_enabled: z.boolean().default(true),
  guestbook_enabled: z.boolean().default(true),
  gift_enabled: z.boolean().default(false),
  gift_title: z.string().max(200).nullable().optional(),
  gift_bank_name: z.string().max(120).nullable().optional(),
  gift_account_name: z.string().max(200).nullable().optional(),
  gift_account_number: z.string().max(80).nullable().optional(),
  gift_qr_image: z.string().max(300000).nullable().optional(),
  music_url: z.string().max(1000).nullable().optional(),
  is_published: z.boolean().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ invitations: [], tableMissing: false });
  }

  try {
    const result = await listAllInvitationsAdmin();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load invitations";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = invitationPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const cleanSlug = sanitizeSlug(parsed.data.slug);
    if (!cleanSlug || cleanSlug === "admin" || cleanSlug === "api") {
      return NextResponse.json({ error: "Invalid or reserved URL slug" }, { status: 400 });
    }

    const emptyToNull = (v: string | null | undefined) => {
      const t = v?.trim();
      return t ? t : null;
    };

    const eventDateObj = new Date(parsed.data.event_date);
    if (Number.isNaN(eventDateObj.getTime())) {
      return NextResponse.json({ error: "Invalid event_date" }, { status: 400 });
    }

    const endObj = parsed.data.event_end_time ? new Date(parsed.data.event_end_time) : null;
    const endIso = endObj && !Number.isNaN(endObj.getTime()) ? endObj.toISOString() : null;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("invitations")
      .insert({
        slug: cleanSlug,
        event_type: parsed.data.event_type,
        template: parsed.data.template,
        accent_color: parsed.data.accent_color,
        title: parsed.data.title.trim(),
        subtitle: emptyToNull(parsed.data.subtitle),
        hosts_text: emptyToNull(parsed.data.hosts_text),
        greeting_text: emptyToNull(parsed.data.greeting_text),
        event_date: eventDateObj.toISOString(),
        event_end_time: endIso,
        venue_name: emptyToNull(parsed.data.venue_name),
        venue_address: emptyToNull(parsed.data.venue_address),
        google_maps_url: emptyToNull(parsed.data.google_maps_url),
        google_maps_embed_url: emptyToNull(parsed.data.google_maps_embed_url),
        cover_image: parsed.data.cover_image ?? null,
        gallery_photos: parsed.data.gallery_photos,
        linked_gallery_slug: emptyToNull(parsed.data.linked_gallery_slug),
        schedule_items: parsed.data.schedule_items,
        dress_code_note: emptyToNull(parsed.data.dress_code_note),
        dress_code_colors: parsed.data.dress_code_colors,
        rsvp_enabled: parsed.data.rsvp_enabled,
        guestbook_enabled: parsed.data.guestbook_enabled,
        gift_enabled: parsed.data.gift_enabled,
        gift_title: emptyToNull(parsed.data.gift_title),
        gift_bank_name: emptyToNull(parsed.data.gift_bank_name),
        gift_account_name: emptyToNull(parsed.data.gift_account_name),
        gift_account_number: emptyToNull(parsed.data.gift_account_number),
        gift_qr_image: emptyToNull(parsed.data.gift_qr_image),
        music_url: emptyToNull(parsed.data.music_url),
        rsvp_access_key: generateRsvpAccessKey(),
        is_published: parsed.data.is_published,
      })
      .select("*")
      .single();

    if (error || !data) {
      const status = error?.code === "23505" ? 409 : 500;
      return NextResponse.json(
        { error: error?.message || "Failed to create invitation" },
        { status }
      );
    }

    return NextResponse.json({ invitation: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create invitation";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
