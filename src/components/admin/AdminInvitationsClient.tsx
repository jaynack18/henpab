"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Mail,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { INVITATION_EVENT_PRESETS } from "@/lib/invitation-presets";
import type { InvitationRecord } from "@/lib/types";

interface AdminInvitationsClientProps {
  initialInvitations: InvitationRecord[];
  tableMissing: boolean;
}

const TEMPLATE_LABELS: Record<InvitationRecord["template"], string> = {
  minimal: "Minimal Editorial",
  romantic: "Romantic Ivory",
  dark: "Modern Dark",
};

export function AdminInvitationsClient({
  initialInvitations,
  tableMissing,
}: AdminInvitationsClientProps) {
  const [invitations, setInvitations] =
    useState<InvitationRecord[]>(initialInvitations);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [guestLinkTarget, setGuestLinkTarget] = useState<InvitationRecord | null>(
    null
  );
  const [guestNameInput, setGuestNameInput] = useState("");
  const [copiedGuestLink, setCopiedGuestLink] = useState(false);

  const handleCopyInvite = async (inv: InvitationRecord) => {
    const url = `${window.location.origin}/invite/${inv.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(`invite-${inv.id}`);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyClientRsvp = async (inv: InvitationRecord) => {
    const url = `${window.location.origin}/invite/${inv.slug}/rsvp?key=${encodeURIComponent(
      inv.rsvp_access_key
    )}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(`rsvp-${inv.id}`);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (inv: InvitationRecord) => {
    const confirmed = window.confirm(
      `ยืนยันการลบการ์ดเชิญ "${inv.title}" และรายชื่อ RSVP ทั้งหมดของการ์ดนี้?`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/invitations/${inv.id}`, { method: "DELETE" });
    if (res.ok) {
      setInvitations((prev) => prev.filter((item) => item.id !== inv.id));
    }
  };

  const getThumbUrl = (inv: InvitationRecord): string | null => {
    if (!inv.cover_image) return null;
    if (inv.cover_image.type === "url") return inv.cover_image.url || null;
    if (inv.cover_image.type === "drive" && inv.cover_image.fileId) {
      if (inv.cover_image.gallerySlug) {
        return `/api/media/${encodeURIComponent(
          inv.cover_image.gallerySlug
        )}/${encodeURIComponent(inv.cover_image.fileId)}?variant=thumb`;
      }
      return `/api/media/invitation/${encodeURIComponent(inv.slug)}/${encodeURIComponent(
        inv.cover_image.fileId
      )}?variant=thumb`;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-normal">การ์ดเชิญออนไลน์ (E-Invitation)</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            สร้างการ์ดเชิญออนไลน์ส่งให้ลูกค้า พร้อมแผนที่ กำหนดการ ดึงรูปจาก Drive และฟอร์มตอบรับ RSVP
          </p>
        </div>

        <Link
          href="/admin/invitations/new"
          className="inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>สร้างการ์ดเชิญใหม่</span>
        </Link>
      </div>

      {tableMissing && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
          <p className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>ยังไม่ได้สร้างตารางการ์ดเชิญใน Supabase</span>
          </p>
          <p className="mt-2">
            กรุณานำคำสั่ง SQL จากไฟล์{" "}
            <code>supabase/migrations/0002_invitations.sql</code> ไปกด Run ใน{" "}
            <strong>Supabase SQL Editor</strong> 1 ครั้งก่อนสร้างการ์ดเชิญใบแรกครับ
          </p>
        </div>
      )}

      {!tableMissing && invitations.length === 0 ? (
        <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-[var(--muted)]" strokeWidth={1.2} />
          <p className="mt-4 text-sm font-medium">ยังไม่มีการ์ดเชิญออนไลน์ในระบบ</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            สร้างการ์ดเชิญงานแต่ง งานบวช รับปริญญา หรืออีเวนต์ พร้อมลิงก์ตอบรับ RSVP และ QR ใส่ซอง
          </p>
          <Link
            href="/admin/invitations/new"
            className="mt-6 inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--bg)]"
          >
            <Plus className="h-4 w-4" />
            <span>สร้างการ์ดเชิญใบแรก</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {invitations.map((inv) => {
            const thumb = getThumbUrl(inv);
            const preset = INVITATION_EVENT_PRESETS[inv.event_type];
            const dateLabel = new Intl.DateTimeFormat("th-TH", {
              year: "numeric",
              month: "short",
              day: "numeric",
            }).format(new Date(inv.event_date));

            return (
              <div
                key={inv.id}
                className="flex flex-col gap-4 border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden border border-[var(--border)] bg-[var(--bg)]">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={inv.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--muted)]">
                        <Mail className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-xl font-normal">{inv.title}</h2>
                      <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px]">
                        {preset?.labelTh || inv.event_type}
                      </span>
                      <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                        {TEMPLATE_LABELS[inv.template]}
                      </span>
                      {!inv.is_published && (
                        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      /invite/{inv.slug} · {dateLabel} ·{" "}
                      <span className="inline-flex items-center gap-1">
                        <Users className="inline h-3 w-3" /> {inv.rsvp_count ?? 0} ตอบรับ
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(inv)}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    {copiedId === `invite-${inv.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอกลิงก์เชิญ</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGuestLinkTarget(inv);
                      setGuestNameInput("");
                      setCopiedGuestLink(false);
                    }}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>ลิงก์ใส่ชื่อแขก</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyClientRsvp(inv)}
                    title="คัดลอกลิงก์ลับส่งให้บ่าวสาว/เจ้าภาพเปิดดูยอด RSVP เอง"
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    {copiedId === `rsvp-${inv.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>คัดลอกลิงก์ RSVP แล้ว</span>
                      </>
                    ) : (
                      <>
                        <Users className="h-3.5 w-3.5" />
                        <span>ลิงก์ดู RSVP ลูกค้า</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/invite/${inv.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>เปิดดู</span>
                  </Link>

                  <Link
                    href={`/admin/invitations/${inv.id}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>แก้ไข &amp; RSVP</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(inv)}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-2.5 py-1.5 text-xs text-red-500 transition hover:border-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Personalized Guest Link Generator Modal */}
      {guestLinkTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-normal">สร้างลิงก์ใส่ชื่อแขก</h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  หน้าซองจะทักทายชื่อแขกคนนั้นโดยอัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGuestLinkTarget(null)}
                className="rounded-full border border-[var(--border)] p-1.5 text-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ชื่อแขกที่ต้องการระบุบนหน้าการ์ด
                </label>
                <input
                  type="text"
                  autoFocus
                  value={guestNameInput}
                  onChange={(e) => {
                    setGuestNameInput(e.target.value);
                    setCopiedGuestLink(false);
                  }}
                  placeholder="เช่น คุณสมชาย และครอบครัว"
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="border border-[var(--border)] bg-[var(--bg)] p-3 text-xs break-all text-[var(--muted)]">
                {`${typeof window !== "undefined" ? window.location.origin : ""}/invite/${
                  guestLinkTarget.slug
                }${
                  guestNameInput.trim()
                    ? `?to=${encodeURIComponent(guestNameInput.trim())}`
                    : ""
                }`}
              </div>

              <button
                type="button"
                onClick={async () => {
                  const url = `${window.location.origin}/invite/${guestLinkTarget.slug}${
                    guestNameInput.trim()
                      ? `?to=${encodeURIComponent(guestNameInput.trim())}`
                      : ""
                  }`;
                  await navigator.clipboard.writeText(url);
                  setCopiedGuestLink(true);
                }}
                className="flex w-full items-center justify-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs font-medium text-[var(--bg)] hover:opacity-90"
              >
                {copiedGuestLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedGuestLink ? "คัดลอกลิงก์แล้ว!" : "คัดลอกลิงก์นี้"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
