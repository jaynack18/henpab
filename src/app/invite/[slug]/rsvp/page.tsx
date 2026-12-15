import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Lock, Users } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getAdminSession } from "@/lib/auth";
import {
  getInvitationBySlug,
  listInvitationRsvps,
  verifyRsvpAccessKey,
} from "@/lib/invitations";
import { getStudioSettings } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const ATTENDANCE_BADGE: Record<string, { label: string; cls: string }> = {
  yes: {
    label: "มาร่วมงาน",
    cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  maybe: {
    label: "ยังไม่แน่ใจ",
    cls: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  no: {
    label: "ไม่สะดวก",
    cls: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300",
  },
};

export default async function ClientRsvpDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const { slug } = await params;
  const { key } = await searchParams;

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
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
        <div className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] text-[var(--accent)]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-normal">
            ลิงก์ดูรายชื่อแขกต้องใช้รหัสเฉพาะงาน
          </h1>
          <p className="mt-2 text-xs text-[var(--muted)]">
            กรุณาเปิดจากลิงก์ส่วนตัวที่ได้รับจาก {settings.studio_name_th}
          </p>
          <Link
            href={`/invite/${encodeURIComponent(slug)}`}
            className="mt-6 inline-flex items-center gap-2 border border-[var(--border)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:border-[var(--accent)]"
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
  const totalGuestsAttending = attendingRows.reduce((sum, r) => sum + (r.guest_count || 1), 0);
  const maybeCount = rsvps.filter((r) => r.attending === "maybe").length;
  const noCount = rsvps.filter((r) => r.attending === "no").length;

  const exportHref = key
    ? `/api/invitations/${invitation.id}/rsvps/export?key=${encodeURIComponent(key)}`
    : `/api/invitations/${invitation.id}/rsvps/export`;

  const pdfHref = key
    ? `/invite/${encodeURIComponent(invitation.slug)}/rsvp/print?key=${encodeURIComponent(key)}&autoprint=1`
    : `/invite/${encodeURIComponent(invitation.slug)}/rsvp/print?autoprint=1`;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            {settings.logo_url && (
              <img
                src={settings.logo_url}
                alt={settings.studio_name_en}
                className="h-7 w-auto object-contain"
              />
            )}
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                RSVP Summary
              </p>
              <h1 className="font-editorial text-xl font-normal sm:text-2xl">
                {invitation.title}
              </h1>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2.5">
            <ThemeToggle />
            <Link
              href={`/invite/${encodeURIComponent(invitation.slug)}`}
              className="border border-[var(--border)] px-3.5 py-2 text-xs hover:border-[var(--accent)]"
            >
              ดูหน้าการ์ดเชิญ
            </Link>
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </a>
            <a
              href={exportHref}
              className="inline-flex items-center gap-1.5 bg-[var(--text)] px-4 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV (Excel)</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--muted)]">ตอบกลับทั้งหมด</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{rsvps.length}</p>
          </div>
          <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--muted)]">มาร่วมงาน (รวมจำนวนคน)</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {attendingRows.length}{" "}
              <span className="text-base font-normal text-[var(--muted)]">
                ({totalGuestsAttending} ท่าน)
              </span>
            </p>
          </div>
          <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--muted)]">ยังไม่แน่ใจ</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-amber-600 dark:text-amber-300">
              {maybeCount}
            </p>
          </div>
          <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--muted)]">ไม่สะดวกมาร่วมงาน</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-red-500">
              {noCount}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--border)] bg-[var(--surface)]">
          {rsvps.length === 0 ? (
            <div className="py-16 text-center text-xs text-[var(--muted)]">
              <Users className="mx-auto mb-3 h-7 w-7 opacity-60" />
              ยังไม่มีรายชื่อแขกตอบรับเข้าร่วมงาน
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] bg-[var(--bg)] text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">ชื่อแขก</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3">จำนวน</th>
                  <th className="px-4 py-3">เบอร์โทร</th>
                  <th className="px-4 py-3">หมายเหตุ</th>
                  <th className="px-4 py-3">คำอวยพร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {rsvps.map((r) => {
                  const badge = ATTENDANCE_BADGE[r.attending] || ATTENDANCE_BADGE.yes;
                  return (
                    <tr key={r.id} className="align-top">
                      <td className="px-4 py-3 font-medium">{r.guest_name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">{r.attending === "yes" ? `${r.guest_count} ท่าน` : "-"}</td>
                      <td className="px-4 py-3 text-[var(--muted)]">{r.phone || "-"}</td>
                      <td className="px-4 py-3 text-[var(--muted)]">{r.note || "-"}</td>
                      <td className="max-w-xs px-4 py-3 text-[var(--muted)]">
                        {r.blessing || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
