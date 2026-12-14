import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getInvitationBySlug } from "@/lib/invitations";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const rsvpSubmitSchema = z.object({
  guest_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(50).nullable().optional(),
  attending: z.enum(["yes", "no", "maybe"]).default("yes"),
  guest_count: z.number().int().min(1).max(20).default(1),
  note: z.string().trim().max(500).nullable().optional(),
  blessing: z.string().trim().max(1000).nullable().optional(),
  _hp: z.string().max(100).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  const { slug } = await context.params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation || !invitation.is_published) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  if (!invitation.rsvp_enabled && !invitation.guestbook_enabled) {
    return NextResponse.json({ error: "RSVP is closed" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = rsvpSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลให้ครบถ้วน" },
        { status: 400 }
      );
    }

    // Simple honeypot check against automated bots
    if (parsed.data._hp && parsed.data._hp.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const supabase = getSupabaseAdmin();
    const cleanBlessing = parsed.data.blessing?.trim() || null;
    const { data, error } = await supabase
      .from("invitation_rsvps")
      .insert({
        invitation_id: invitation.id,
        guest_name: parsed.data.guest_name,
        phone: parsed.data.phone?.trim() || null,
        attending: invitation.rsvp_enabled ? parsed.data.attending : "yes",
        guest_count:
          invitation.rsvp_enabled && parsed.data.attending === "yes"
            ? parsed.data.guest_count
            : 1,
        note: parsed.data.note?.trim() || null,
        blessing: invitation.guestbook_enabled ? cleanBlessing : null,
      })
      .select("id, guest_name, blessing, created_at")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to save RSVP" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        entry: data.blessing ? data : null,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
