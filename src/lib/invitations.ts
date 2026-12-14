import crypto from "node:crypto";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
export { INVITATION_EVENT_PRESETS } from "@/lib/invitation-presets";
import type {
  InvitationMediaItem,
  InvitationPublicView,
  InvitationRecord,
  InvitationRsvp,
  PublicGuestbookEntry,
} from "@/lib/types";

export function getInvitationMediaUrl(
  slug: string,
  media: InvitationMediaItem | null | undefined,
  variant: "thumb" | "view" | "og" = "view"
): string | null {
  if (!media) return null;
  if (media.type === "url") {
    return media.url?.trim() || null;
  }
  if (media.type === "drive" && media.fileId) {
    return `/api/media/invitation/${encodeURIComponent(slug)}/${encodeURIComponent(
      media.fileId
    )}?variant=${variant}`;
  }
  return null;
}

export function toPublicInvitationView(row: InvitationRecord): InvitationPublicView {
  const { rsvp_access_key: _ignored, ...rest } = row;
  void _ignored;
  return rest;
}

export function generateRsvpAccessKey(): string {
  return crypto.randomBytes(18).toString("hex");
}

export function verifyRsvpAccessKey(
  candidate: string | null | undefined,
  expected: string | null | undefined
): boolean {
  if (!candidate || !expected) return false;
  const a = Buffer.from(candidate.trim(), "utf8");
  const b = Buffer.from(expected.trim(), "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    (error.message?.includes("Could not find the table") ?? false)
  );
}

export async function listAllInvitationsAdmin(): Promise<{
  invitations: InvitationRecord[];
  tableMissing: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { invitations: [], tableMissing: false };
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return { invitations: [], tableMissing: true };
    }
    throw new Error(error.message);
  }

  const rows = (data ?? []) as InvitationRecord[];
  if (rows.length === 0) {
    return { invitations: [], tableMissing: false };
  }

  const { data: rsvpRows } = await supabase
    .from("invitation_rsvps")
    .select("invitation_id")
    .in(
      "invitation_id",
      rows.map((r) => r.id)
    );

  const counts = new Map<string, number>();
  for (const r of rsvpRows ?? []) {
    const id = (r as { invitation_id: string }).invitation_id;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return {
    invitations: rows.map((row) => ({
      ...row,
      rsvp_count: counts.get(row.id) ?? 0,
    })),
    tableMissing: false,
  };
}

export async function getInvitationById(id: string): Promise<InvitationRecord | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as InvitationRecord;
}

export async function getInvitationBySlug(slug: string): Promise<InvitationRecord | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as InvitationRecord;
}

export async function listInvitationRsvps(
  invitationId: string
): Promise<InvitationRsvp[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitation_rsvps")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as InvitationRsvp[];
}

export async function listPublicGuestbook(
  invitationId: string
): Promise<PublicGuestbookEntry[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("invitation_rsvps")
    .select("id, guest_name, blessing, created_at")
    .eq("invitation_id", invitationId)
    .not("blessing", "is", null)
    .neq("blessing", "")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) return [];
  return (data as PublicGuestbookEntry[]).filter((row) => Boolean(row.blessing?.trim()));
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatRsvpsAsCsv(rsvps: InvitationRsvp[]): string {
  const headers = [
    "ชื่อแขก (Guest Name)",
    "สถานะ (Attendance)",
    "จำนวนคน (Guests)",
    "เบอร์โทร (Phone)",
    "หมายเหตุ (Note)",
    "คำอวยพร (Blessing)",
    "เวลาที่ส่ง (Submitted At)",
  ];
  const statusMap = {
    yes: "มาร่วมงาน",
    no: "ไม่สะดวกมาร่วมงาน",
    maybe: "ยังไม่แน่ใจ",
  };

  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const r of rsvps) {
    lines.push(
      [
        r.guest_name,
        statusMap[r.attending] || r.attending,
        r.guest_count,
        r.phone || "",
        r.note || "",
        r.blessing || "",
        r.created_at,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }
  // UTF-8 BOM ensures Thai text opens cleanly in Microsoft Excel
  return `\uFEFF${lines.join("\r\n")}`;
}
