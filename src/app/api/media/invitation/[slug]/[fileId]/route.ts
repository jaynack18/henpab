import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { fetchDriveThumbnail, getValidAccessToken } from "@/lib/google-drive";
import { getInvitationBySlug } from "@/lib/invitations";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string; fileId: string }> }
) {
  const { slug, fileId } = await context.params;
  const variantParam = request.nextUrl.searchParams.get("variant") || "view";
  const maxSize =
    variantParam === "thumb" ? 560 : variantParam === "og" ? 1200 : 1500;

  const invitation = await getInvitationBySlug(slug);
  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  const adminSession = await getAdminSession();
  if (!invitation.is_published && !adminSession) {
    return NextResponse.json({ error: "Invitation is private" }, { status: 403 });
  }

  const allowedIds = new Set<string>();
  if (invitation.cover_image?.type === "drive" && invitation.cover_image.fileId) {
    allowedIds.add(invitation.cover_image.fileId);
  }
  for (const item of invitation.gallery_photos ?? []) {
    if (item.type === "drive" && item.fileId) {
      allowedIds.add(item.fileId);
    }
  }

  if (!allowedIds.has(fileId)) {
    return NextResponse.json(
      { error: "File does not belong to this invitation" },
      { status: 404 }
    );
  }

  try {
    const token = await getValidAccessToken();
    const upstream = await fetchDriveThumbnail(fileId, maxSize, token);

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Failed to fetch invitation media (${upstream.status})` },
        { status: 502 }
      );
    }

    const headers = new Headers();
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "image/jpeg");
    const contentLength = upstream.headers.get("Content-Length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }
    headers.set(
      "Cache-Control",
      invitation.is_published
        ? "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000, immutable"
        : "private, max-age=600"
    );

    return new NextResponse(upstream.body, { status: 200, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Media proxy error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
