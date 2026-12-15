import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { RsvpPrintActions } from "@/components/invitation/RsvpPrintActions";
import { getAdminSession } from "@/lib/auth";
import {
  getInvitationBySlug,
  listInvitationRsvps,
  verifyRsvpAccessKey,
} from "@/lib/invitations";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const PRINT_BADGE: Record<string, { label: string; cls: string }> = {
  yes: {
    label: "มาร่วมงาน",
    cls: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  maybe: {
    label: "ยังไม่แน่ใจ",
    cls: "border-amber-300 bg-amber-50 text-amber-800",
  },
  no: {
    label: "ไม่สะดวก",
    cls: "border-red-300 bg-red-50 text-red-700",
  },
};

export default async function RsvpPrintPdfPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string; autoprint?: string }>;
}) {
  const { slug } = await params;
  const { key, autoprint } = await searchParams;

  const [invitation, settings, adminSession] = await Promise.all([
    getInvitationBySlug(slug),
    getStudioSettings(),
    getAdminSession(),
  ]);

  if (!invitation) {
    notFound();
  }

  const keyValid = verifyRsvpAccessKey(key, invitation.rsvp_access_key);
  if (!adminSession && !keyValid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-6 py-16 text-[#181816]">
        <div className="w-full max-w-md border border-stone-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-stone-200 text-stone-700">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-xl font-medium">
            ลิงก์ส่งออก PDF รายชื่อแขกต้องใช้รหัสเฉพาะงาน
          </h1>
          <p className="mt-2 text-xs text-stone-500">
            กรุณาเปิดจากลิงก์ส่วนตัวที่ได้รับจาก {settings.studio_name_th}
          </p>
          <Link
            href={`/invite/${encodeURIComponent(slug)}`}
            className="mt-6 inline-flex items-center gap-2 border border-stone-300 px-5 py-2.5 text-xs hover:border-stone-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าการ์ดเชิญ</span>
          </Link>
        </div>
      </div>
    );
  }

  const rsvps = await listInvitationRsvps(invitation.id);
  const attendingRows = rsvps.filter((r) => r.attending === "yes");
  const totalGuestsAttending = attendingRows.reduce(
    (sum, r) => sum + (r.guest_count || 1),
    0
  );
  const maybeCount = rsvps.filter((r) => r.attending === "maybe").length;
  const noCount = rsvps.filter((r) => r.attending === "no").length;

  const formattedEventDate = (() => {
    const raw = (invitation.event_date || "").trim();
    if (!raw) return null;
    try {
      const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
        ? new Date(`${raw}T00:00:00+07:00`)
        : new Date(raw);
      if (Number.isNaN(parsed.getTime())) return raw;
      return new Intl.DateTimeFormat("th-TH", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Bangkok",
      }).format(parsed);
    } catch {
      return raw;
    }
  })();

  const exportedAt = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(new Date());

  const backHref = key
    ? `/invite/${encodeURIComponent(invitation.slug)}/rsvp?key=${encodeURIComponent(key)}`
    : `/invite/${encodeURIComponent(invitation.slug)}/rsvp`;

  const csvHref = key
    ? `/api/invitations/${invitation.id}/rsvps/export?key=${encodeURIComponent(key)}`
    : `/api/invitations/${invitation.id}/rsvps/export`;

  return (
    <div className="min-h-screen bg-stone-100 text-[#181816] print:min-h-0 print:bg-white">
      <RsvpPrintActions
        autoPrint={autoprint === "1"}
        documentTitle={`${invitation.title} - รายชื่อ RSVP`}
        backHref={backHref}
        csvHref={csvHref}
      />

      <div className="mx-auto my-6 max-w-[210mm] bg-white p-8 shadow-lg print:my-0 print:max-w-none print:p-0 print:shadow-none sm:p-10">
        {/* Report Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-stone-800 pb-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
              รายงานรายชื่อแขกตอบรับ (RSVP Summary)
            </p>
            <h1 className="font-invite-serif mt-1.5 text-2xl font-bold text-stone-900 sm:text-3xl">
              {invitation.title}
            </h1>
            <div className="mt-1.5 space-y-0.5 text-xs text-stone-600">
              {formattedEventDate && <p>วันที่จัดงาน: {formattedEventDate}</p>}
              {invitation.venue_name && <p>สถานที่: {invitation.venue_name}</p>}
            </div>
          </div>

          <div className="text-right text-xs text-stone-500">
            {settings.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logo_url}
                alt={settings.studio_name_en}
                className="ml-auto mb-1.5 h-6 w-auto object-contain"
              />
            ) : (
              <p className="font-medium text-stone-700">{settings.studio_name_th}</p>
            )}
            <p>พิมพ์เมื่อ: {exportedAt}</p>
          </div>
        </header>

        {/* Summary KPI Strip */}
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="border border-stone-200 bg-stone-50/70 p-3.5">
            <p className="text-[11px] text-stone-500">ตอบกลับทั้งหมด</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900">
              {rsvps.length} <span className="text-xs font-normal text-stone-500">รายการ</span>
            </p>
          </div>
          <div className="border border-emerald-200 bg-emerald-50/50 p-3.5">
            <p className="text-[11px] text-emerald-700">มาร่วมงาน</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-800">
              {attendingRows.length}{" "}
              <span className="text-xs font-normal text-emerald-700">
                ({totalGuestsAttending} ท่าน)
              </span>
            </p>
          </div>
          <div className="border border-amber-200 bg-amber-50/50 p-3.5">
            <p className="text-[11px] text-amber-700">ยังไม่แน่ใจ</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-amber-800">{maybeCount}</p>
          </div>
          <div className="border border-red-200 bg-red-50/50 p-3.5">
            <p className="text-[11px] text-red-700">ไม่สะดวก</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-red-700">{noCount}</p>
          </div>
        </section>

        {/* Guest Table */}
        <section className="mt-6">
          {rsvps.length === 0 ? (
            <div className="border border-dashed border-stone-300 py-12 text-center text-xs text-stone-500">
              ยังไม่มีรายชื่อแขกตอบรับเข้าร่วมงาน
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-stone-300 bg-stone-100 text-[11px] font-semibold text-stone-700">
                  <th className="w-10 px-2.5 py-2.5 text-center">#</th>
                  <th className="px-2.5 py-2.5">ชื่อแขก</th>
                  <th className="w-24 px-2.5 py-2.5">สถานะ</th>
                  <th className="w-16 px-2.5 py-2.5 text-center">จำนวน</th>
                  <th className="w-28 px-2.5 py-2.5">เบอร์โทร</th>
                  <th className="px-2.5 py-2.5">หมายเหตุ / คำอวยพร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {rsvps.map((r, idx) => {
                  const badge = PRINT_BADGE[r.attending] || PRINT_BADGE.yes;
                  const noteAndBlessing = [r.note, r.blessing].filter(Boolean).join(" — ");
                  return (
                    <tr key={r.id} className="align-top">
                      <td className="px-2.5 py-2.5 text-center text-stone-500">{idx + 1}</td>
                      <td className="px-2.5 py-2.5 font-medium text-stone-900">
                        {r.guest_name}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-stone-800">
                        {r.attending === "yes" ? `${r.guest_count} ท่าน` : "-"}
                      </td>
                      <td className="px-2.5 py-2.5 text-stone-600">{r.phone || "-"}</td>
                      <td className="px-2.5 py-2.5 leading-relaxed text-stone-600">
                        {noteAndBlessing || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
