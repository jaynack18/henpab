import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listInvitationRsvps } from "@/lib/invitations";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ rsvps: [] });
  }

  const { id } = await context.params;
  const rsvps = await listInvitationRsvps(id);
  return NextResponse.json({ rsvps });
}

export async function DELETE(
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
  const rsvpId = request.nextUrl.searchParams.get("rsvpId");
  if (!rsvpId) {
    return NextResponse.json({ error: "rsvpId is required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("invitation_rsvps")
    .delete()
    .eq("id", rsvpId)
    .eq("invitation_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
