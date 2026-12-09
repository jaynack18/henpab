import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { listAllGalleriesAdmin, sanitizeSlug, toGallerySummary } from "@/lib/galleries";
import { syncGalleryFromDrive } from "@/lib/google-drive";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const createGallerySchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).nullable().optional(),
  slug: z.string().min(1).max(120),
  event_date: z.string().nullable().optional(),
  drive_folder_id: z.string().min(1),
  drive_folder_name: z.string().min(1),
  theme: z.enum(["light", "dark"]).default("light"),
  is_public: z.boolean().default(false),
  allow_download: z.boolean().default(true),
  password: z.string().max(100).nullable().optional(),
  expires_at: z.string().nullable().optional(),
  external_download_url: z.string().max(500).nullable().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ galleries: [] });
  }

  try {
    const galleries = await listAllGalleriesAdmin();
    return NextResponse.json({ galleries });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load galleries";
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
    const parsed = createGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const cleanSlug = sanitizeSlug(parsed.data.slug);
    if (!cleanSlug || cleanSlug === "demo" || cleanSlug === "admin" || cleanSlug === "api") {
      return NextResponse.json(
        { error: "Invalid or reserved URL slug" },
        { status: 400 }
      );
    }

    const passwordHash = parsed.data.password?.trim()
      ? hashPassword(parsed.data.password.trim())
      : null;

    const supabase = getSupabaseAdmin();
    const { data: inserted, error } = await supabase
      .from("galleries")
      .insert({
        slug: cleanSlug,
        title: parsed.data.title.trim(),
        subtitle: parsed.data.subtitle?.trim() || null,
        event_date: parsed.data.event_date || null,
        drive_folder_id: parsed.data.drive_folder_id.trim(),
        drive_folder_name: parsed.data.drive_folder_name.trim(),
        theme: parsed.data.theme,
        is_public: parsed.data.is_public,
        allow_download: parsed.data.allow_download,
        password_hash: passwordHash,
        expires_at: parsed.data.expires_at ? new Date(parsed.data.expires_at).toISOString() : null,
        external_download_url: parsed.data.external_download_url?.trim() || null,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      const status = error?.code === "23505" ? 409 : 500;
      return NextResponse.json(
        { error: error?.message || "Failed to create gallery" },
        { status }
      );
    }

    let syncResult: { setCount: number; photoCount: number } | null = null;
    let syncError: string | null = null;
    try {
      syncResult = await syncGalleryFromDrive(inserted.id);
    } catch (err) {
      syncError = err instanceof Error ? err.message : "Initial sync failed";
    }

    const { data: fresh } = await supabase
      .from("galleries")
      .select("*")
      .eq("id", inserted.id)
      .single();

    return NextResponse.json(
      {
        gallery: toGallerySummary(fresh || inserted),
        syncResult,
        syncError,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create gallery";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
