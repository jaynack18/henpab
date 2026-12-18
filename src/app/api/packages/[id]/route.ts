import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { packagePayloadSchema } from "@/app/api/packages/route";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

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
    const parsed = packagePayloadSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (d.category !== undefined) updateData.category = d.category;
    if (d.title !== undefined) updateData.title = d.title.trim();
    if (d.price_label !== undefined) updateData.price_label = d.price_label.trim();
    if (d.duration_label !== undefined) updateData.duration_label = d.duration_label.trim();
    if (d.description !== undefined) updateData.description = d.description.trim();
    if (d.features !== undefined) {
      updateData.features = d.features.map((f) => f.trim()).filter(Boolean);
    }
    if (d.sample_photos !== undefined) updateData.sample_photos = d.sample_photos;
    if (d.is_featured !== undefined) updateData.is_featured = d.is_featured;
    if (d.is_published !== undefined) updateData.is_published = d.is_published;
    if (d.sort_order !== undefined) updateData.sort_order = d.sort_order;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("photo_packages")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update package" },
        { status: 500 }
      );
    }

    return NextResponse.json({ package: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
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
  const { error } = await supabase.from("photo_packages").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
