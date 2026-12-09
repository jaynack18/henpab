import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { resolveDriveFolder } from "@/lib/google-drive";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { input?: string; url?: string };
    const raw = (body.input ?? body.url ?? "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "กรุณาวางลิงก์โฟลเดอร์ Google Drive หรือ Folder ID" },
        { status: 400 }
      );
    }

    const folder = await resolveDriveFolder(raw);
    return NextResponse.json({ folder });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "ไม่สามารถดึงข้อมูลโฟลเดอร์ Google Drive ได้";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
