import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listDriveFolders } from "@/lib/google-drive";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parentId = request.nextUrl.searchParams.get("parentId") || "root";
  const search = request.nextUrl.searchParams.get("q") || "";

  try {
    const result = await listDriveFolders(parentId, search);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list Google Drive folders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
