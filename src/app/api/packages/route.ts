import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { listAllPackagesAdmin } from "@/lib/studio-content";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const mediaItemSchema = z.object({
  type: z.enum(["drive", "url"]),
  fileId: z.string().max(200).optional(),
  gallerySlug: z.string().max(200).optional(),
  filename: z.string().max(300).optional(),
  url: z.string().max(1000).optional(),
});

export const packagePayloadSchema = z.object({
  category: z.enum(["wedding", "prewedding", "ordination", "graduation", "event"]),
  title: z.string().min(1).max(200),
  price_label: z.string().min(1).max(120),
  duration_label: z.string().max(120).default(""),
  description: z.string().max(2000).default(""),
  features: z.array(z.string().max(300)).max(25).default([]),
  sample_photos: z.array(mediaItemSchema).max(24).default([]),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ packages: [], configured: false });
  }

  try {
    const packages = await listAllPackagesAdmin();
    return NextResponse.json({ packages, configured: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load packages";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = packagePayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("photo_packages")
      .insert({
        category: d.category,
        title: d.title.trim(),
        price_label: d.price_label.trim(),
        duration_label: d.duration_label.trim(),
        description: d.description.trim(),
        features: d.features.map((f) => f.trim()).filter(Boolean),
        sample_photos: d.sample_photos,
        is_featured: d.is_featured,
        is_published: d.is_published,
        sort_order: d.sort_order,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to create package" },
        { status: 500 }
      );
    }

    return NextResponse.json({ package: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
