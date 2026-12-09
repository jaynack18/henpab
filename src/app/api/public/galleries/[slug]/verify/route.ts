import { NextRequest, NextResponse } from "next/server";
import { grantGalleryAccessCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/crypto";
import { getGalleryRowBySlug, isGalleryExpired } from "@/lib/galleries";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const gallery = await getGalleryRowBySlug(slug);
  if (!gallery) {
    return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
  }
  if (isGalleryExpired(gallery.expires_at)) {
    return NextResponse.json({ error: "Gallery expired" }, { status: 410 });
  }
  if (!gallery.password_hash) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = (await request.json()) as { password?: string };
    const candidate = body.password || "";
    if (!verifyPassword(candidate, gallery.password_hash)) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    await grantGalleryAccessCookie(slug, gallery.password_hash);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
