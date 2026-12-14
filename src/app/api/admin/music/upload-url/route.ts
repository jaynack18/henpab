import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const MUSIC_BUCKET = "invitation-music";
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB
const ALLOWED_EXTS = new Set(["mp3", "m4a", "wav", "ogg", "aac", "webm"]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      filename?: string;
      contentType?: string;
      fileSize?: number;
    };

    const filename = (body.filename || "").trim();
    const contentType = (body.contentType || "").trim().toLowerCase();
    const fileSize = Number(body.fileSize || 0);

    if (!filename) {
      return NextResponse.json({ error: "กรุณาระบุชื่อไฟล์" }, { status: 400 });
    }

    const extMatch = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
    const ext = extMatch?.[1] || "mp3";
    if (!ALLOWED_EXTS.has(ext) && !contentType.startsWith("audio/")) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์เสียง (.mp3, .m4a, .wav, .ogg)" },
        { status: 400 }
      );
    }

    if (fileSize > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "ไฟล์เพลงต้องมีขนาดไม่เกิน 20 MB" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Ensure the public bucket exists
    const { data: bucketInfo } = await supabase.storage.getBucket(MUSIC_BUCKET);
    if (!bucketInfo) {
      const { error: bucketErr } = await supabase.storage.createBucket(MUSIC_BUCKET, {
        public: true,
        fileSizeLimit: MAX_AUDIO_BYTES,
        allowedMimeTypes: ["audio/*"],
      });
      if (bucketErr && !bucketErr.message.toLowerCase().includes("already exists")) {
        return NextResponse.json(
          { error: `ไม่สามารถสร้างที่เก็บไฟล์เพลงได้: ${bucketErr.message}` },
          { status: 500 }
        );
      }
    }

    const baseName = filename
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);

    const storagePath = `${Date.now()}-${baseName || "track"}.${ext}`;
    const { data: signed, error: signErr } = await supabase.storage
      .from(MUSIC_BUCKET)
      .createSignedUploadUrl(storagePath);

    if (signErr || !signed) {
      return NextResponse.json(
        { error: signErr?.message || "Failed to create upload URL" },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage.from(MUSIC_BUCKET).getPublicUrl(storagePath);

    return NextResponse.json({
      signedUrl: signed.signedUrl,
      token: signed.token,
      path: signed.path,
      publicUrl: pub.publicUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to prepare upload";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
