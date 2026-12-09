"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  Globe,
  Lock,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { GallerySummary } from "@/lib/types";

export function AdminDashboardClient({
  initialGalleries,
}: {
  initialGalleries: GallerySummary[];
}) {
  const router = useRouter();
  const [galleries, setGalleries] = useState<GallerySummary[]>(initialGalleries);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleCopy = async (gal: GallerySummary) => {
    const url = `${window.location.origin}/g/${gal.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(gal.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSync = async (gal: GallerySummary) => {
    setSyncingId(gal.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/galleries/${gal.id}/sync`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`ซิงก์ล้มเหลว (${gal.title}): ${data.error || "Unknown error"}`);
        return;
      }
      setMessage(`ซิงก์ "${gal.title}" สำเร็จ (${data.setCount} หมวด, ${data.photoCount} ภาพ)`);
      router.refresh();
      const listRes = await fetch("/api/galleries");
      if (listRes.ok) {
        const listData = await listRes.json();
        setGalleries(listData.galleries || []);
      }
    } finally {
      setSyncingId(null);
    }
  };

  const handleDelete = async (gal: GallerySummary) => {
    const confirmed = window.confirm(
      `ยืนยันการลบแกลเลอรี "${gal.title}" ออกจากเว็บ? (ไฟล์ใน Google Drive จะไม่ถูกลบ)`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/galleries/${gal.id}`, { method: "DELETE" });
    if (res.ok) {
      setGalleries((prev) => prev.filter((item) => item.id !== gal.id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-normal">แกลเลอรีทั้งหมด</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            จัดการงานส่งลูกค้า ซิงก์โฟลเดอร์จาก Google Drive และคัดลอกลิงก์ส่งงาน
          </p>
        </div>

        <Link
          href="/admin/galleries/new"
          className="inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
        >
          <FolderPlus className="h-4 w-4" />
          <span>สร้างแกลเลอรีใหม่</span>
        </Link>
      </div>

      {message && (
        <div className="border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-3 text-xs">
          {message}
        </div>
      )}

      {galleries.length === 0 ? (
        <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <Camera className="mx-auto h-8 w-8 text-[var(--muted)]" strokeWidth={1.2} />
          <p className="mt-4 text-sm font-medium">ยังไม่มีแกลเลอรีในระบบ</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            กดปุ่ม “สร้างแกลเลอรีใหม่” เพื่อเลือกโฟลเดอร์จาก Google Drive มาแสดงเป็นแกลเลอรีส่งลูกค้า
          </p>
          <Link
            href="/admin/galleries/new"
            className="mt-6 inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--bg)]"
          >
            <FolderPlus className="h-4 w-4" />
            <span>สร้างแกลเลอรีแรก</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {galleries.map((gal) => {
            const isExpired =
              gal.expires_at && new Date(gal.expires_at).getTime() < Date.now();
            const thumb = gal.cover_photo_file_id
              ? `/api/media/${encodeURIComponent(gal.slug)}/${encodeURIComponent(
                  gal.cover_photo_file_id
                )}?variant=thumb`
              : null;

            return (
              <div
                key={gal.id}
                className="flex flex-col gap-4 border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-28 shrink-0 overflow-hidden border border-[var(--border)] bg-[var(--bg)]">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={gal.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--muted)]">
                        <Camera className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-xl font-normal">{gal.title}</h2>
                      {gal.is_public ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                          <Globe className="h-2.5 w-2.5" />
                          Public
                        </span>
                      ) : (
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                          Unlisted
                        </span>
                      )}
                      {gal.has_password && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/40 px-2 py-0.5 text-[10px] text-[var(--accent)]">
                          <Lock className="h-2.5 w-2.5" />
                          Password
                        </span>
                      )}
                      {gal.allow_download && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                          <Download className="h-2.5 w-2.5" />
                          Download
                        </span>
                      )}
                      {isExpired && (
                        <span className="rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-[10px] text-red-500">
                          Expired
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      /g/{gal.slug} · {gal.photo_count} ภาพ · Drive: {gal.drive_folder_name}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(gal)}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    {copiedId === gal.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอกลิงก์</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/g/${gal.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>เปิดดู</span>
                  </Link>

                  <button
                    type="button"
                    disabled={syncingId === gal.id}
                    onClick={() => handleSync(gal)}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncingId === gal.id ? "animate-spin" : ""}`}
                    />
                    <span>{syncingId === gal.id ? "กำลังซิงก์..." : "ซิงก์ Drive"}</span>
                  </button>

                  <Link
                    href={`/admin/galleries/${gal.id}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>แก้ไข</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(gal)}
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
    </div>
  );
}
