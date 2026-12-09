import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { getGalleryDetailById, sanitizeSlug, toGallerySummary } from "@/lib/galleries";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const patchGallerySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subtitle: z.string().max(300).nullable().optional(),
  slug: z.string().min(1).max(120).optional(),
  event_date: z.string().nullable().optional(),
  drive_folder_id: z.string().min(1).optional(),
  drive_folder_name: z.string().min(1).optional(),
  cover_photo_file_id: z.string().nullable().optional(),
  cover_focal_x: z.number().int().min(0).max(100).optional(),
  cover_focal_y: z.number().int().min(0).max(100).optional(),
  theme: z.enum(["light", "dark"]).optional(),
  is_public: z.boolean().optional(),
  allow_download: z.boolean().optional(),
  password: z.string().max(100).nullable().optional(),
  clear_password: z.boolean().optional(),
  expires_at: z.string().nullable().optional(),
  external_download_url: z.string().max(500).nullable().optional(),
});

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
  const gallery = await getGalleryDetailById(id);
  if (!gallery) {
    return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
  }
  return NextResponse.json({ gallery });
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
    const parsed = patchGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    const d = parsed.data;

    if (d.title !== undefined) updateData.title = d.title.trim();
    if (d.subtitle !== undefined) updateData.subtitle = d.subtitle?.trim() || null;
    if (d.slug !== undefined) {
      const cleanSlug = sanitizeSlug(d.slug);
      if (!cleanSlug || cleanSlug === "demo" || cleanSlug === "admin" || cleanSlug === "api") {
        return NextResponse.json({ error: "Invalid or reserved slug" }, { status: 400 });
      }
      updateData.slug = cleanSlug;
    }
    if (d.event_date !== undefined) updateData.event_date = d.event_date || null;
    if (d.drive_folder_id !== undefined) updateData.drive_folder_id = d.drive_folder_id.trim();
    if (d.drive_folder_name !== undefined) updateData.drive_folder_name = d.drive_folder_name.trim();
    if (d.cover_photo_file_id !== undefined) updateData.cover_photo_file_id = d.cover_photo_file_id;
    if (d.cover_focal_x !== undefined) updateData.cover_focal_x = d.cover_focal_x;
    if (d.cover_focal_y !== undefined) updateData.cover_focal_y = d.cover_focal_y;
    if (d.theme !== undefined) updateData.theme = d.theme;
    if (d.is_public !== undefined) updateData.is_public = d.is_public;
    if (d.allow_download !== undefined) updateData.allow_download = d.allow_download;
    if (d.clear_password) {
      updateData.password_hash = null;
    } else if (d.password && d.password.trim()) {
      updateData.password_hash = hashPassword(d.password.trim());
    }
    if (d.expires_at !== undefined) {
      updateData.expires_at = d.expires_at ? new Date(d.expires_at).toISOString() : null;
    }
    if (d.external_download_url !== undefined) {
      updateData.external_download_url = d.external_download_url?.trim() || null;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("galleries")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      const status = error?.code === "23505" ? 409 : 500;
      return NextResponse.json(
        { error: error?.message || "Failed to update gallery" },
        { status }
      );
    }

    return NextResponse.json({ gallery: toGallerySummary(data) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update gallery";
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
  const { error } = await supabase.from("galleries").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
