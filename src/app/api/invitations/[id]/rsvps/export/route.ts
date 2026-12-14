import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  formatRsvpsAsCsv,
  getInvitationById,
  listInvitationRsvps,
  verifyRsvpAccessKey,
} from "@/lib/invitations";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const invitation = await getInvitationById(id);
  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  const adminSession = await getAdminSession();
  const providedKey = request.nextUrl.searchParams.get("key");
  const keyValid = verifyRsvpAccessKey(providedKey, invitation.rsvp_access_key);

  if (!adminSession && !keyValid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rsvps = await listInvitationRsvps(invitation.id);
  const csv = formatRsvpsAsCsv(rsvps);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(
        `${invitation.slug}-rsvp.csv`
      )}`,
      "Cache-Control": "no-store",
    },
  });
}
