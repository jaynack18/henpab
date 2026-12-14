import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sanitizeSlug } from "@/lib/galleries";
import { getInvitationById } from "@/lib/invitations";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { invitationPayloadSchema } from "@/app/api/invitations/route";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const invitation = await getInvitationById(id);
  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }
  return NextResponse.json({ invitation });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = invitationPayloadSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const emptyToNull = (v: string | null | undefined) => {
      const t = v?.trim();
      return t ? t : null;
    };

    const updateData: Record<string, unknown> = {};
    if (d.slug !== undefined) {
      const cleanSlug = sanitizeSlug(d.slug);
      if (!cleanSlug || cleanSlug === "admin" || cleanSlug === "api") {
        return NextResponse.json({ error: "Invalid or reserved slug" }, { status: 400 });
      }
      updateData.slug = cleanSlug;
    }
    if (d.event_type !== undefined) updateData.event_type = d.event_type;
    if (d.template !== undefined) updateData.template = d.template;
    if (d.accent_color !== undefined) updateData.accent_color = d.accent_color;
    if (d.title !== undefined) updateData.title = d.title.trim();
    if (d.subtitle !== undefined) updateData.subtitle = emptyToNull(d.subtitle);
    if (d.hosts_text !== undefined) updateData.hosts_text = emptyToNull(d.hosts_text);
    if (d.greeting_text !== undefined) updateData.greeting_text = emptyToNull(d.greeting_text);
    if (d.event_date !== undefined) {
      const dt = new Date(d.event_date);
      if (Number.isNaN(dt.getTime())) {
        return NextResponse.json({ error: "Invalid event_date" }, { status: 400 });
      }
      updateData.event_date = dt.toISOString();
    }
    if (d.event_end_time !== undefined) {
      if (!d.event_end_time) {
        updateData.event_end_time = null;
      } else {
        const dt = new Date(d.event_end_time);
        updateData.event_end_time = Number.isNaN(dt.getTime()) ? null : dt.toISOString();
      }
    }
    if (d.venue_name !== undefined) updateData.venue_name = emptyToNull(d.venue_name);
    if (d.venue_address !== undefined) updateData.venue_address = emptyToNull(d.venue_address);
    if (d.google_maps_url !== undefined) updateData.google_maps_url = emptyToNull(d.google_maps_url);
    if (d.google_maps_embed_url !== undefined) {
      updateData.google_maps_embed_url = emptyToNull(d.google_maps_embed_url);
    }
    if (d.cover_image !== undefined) updateData.cover_image = d.cover_image;
    if (d.gallery_photos !== undefined) updateData.gallery_photos = d.gallery_photos;
    if (d.linked_gallery_slug !== undefined) {
      updateData.linked_gallery_slug = emptyToNull(d.linked_gallery_slug);
    }
    if (d.schedule_items !== undefined) updateData.schedule_items = d.schedule_items;
    if (d.dress_code_note !== undefined) updateData.dress_code_note = emptyToNull(d.dress_code_note);
    if (d.dress_code_colors !== undefined) updateData.dress_code_colors = d.dress_code_colors;
    if (d.rsvp_enabled !== undefined) updateData.rsvp_enabled = d.rsvp_enabled;
    if (d.guestbook_enabled !== undefined) updateData.guestbook_enabled = d.guestbook_enabled;
    if (d.gift_enabled !== undefined) updateData.gift_enabled = d.gift_enabled;
    if (d.gift_title !== undefined) updateData.gift_title = emptyToNull(d.gift_title);
    if (d.gift_bank_name !== undefined) updateData.gift_bank_name = emptyToNull(d.gift_bank_name);
    if (d.gift_account_name !== undefined) {
      updateData.gift_account_name = emptyToNull(d.gift_account_name);
    }
    if (d.gift_account_number !== undefined) {
      updateData.gift_account_number = emptyToNull(d.gift_account_number);
    }
    if (d.gift_qr_image !== undefined) updateData.gift_qr_image = emptyToNull(d.gift_qr_image);
    if (d.music_url !== undefined) updateData.music_url = emptyToNull(d.music_url);
    if (d.is_published !== undefined) updateData.is_published = d.is_published;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("invitations")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      const status = error?.code === "23505" ? 409 : 500;
      return NextResponse.json(
        { error: error?.message || "Failed to update invitation" },
        { status }
      );
    }

    return NextResponse.json({ invitation: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update invitation";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("invitations").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
