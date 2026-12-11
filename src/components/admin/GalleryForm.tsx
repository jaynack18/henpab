"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  FolderSearch,
  Link2,
  Loader2,
  RefreshCw,
  Save,
  Search,
} from "lucide-react";
import { DriveFolderPicker } from "@/components/admin/DriveFolderPicker";
import type { DriveFolderItem, GalleryDetail, ThemeMode } from "@/lib/types";

interface GalleryFormProps {
  mode: "create" | "edit";
  initialGallery?: GalleryDetail;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function GalleryForm({ mode, initialGallery }: GalleryFormProps) {
  const router = useRouter();
  const [showPicker, setShowPicker] = useState(false);

  const [title, setTitle] = useState(initialGallery?.title ?? "");
  const [subtitle, setSubtitle] = useState(initialGallery?.subtitle ?? "");
  const [slug, setSlug] = useState(initialGallery?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [eventDate, setEventDate] = useState(initialGallery?.event_date ?? "");
  const [driveFolderId, setDriveFolderId] = useState(initialGallery?.drive_folder_id ?? "");
  const [driveFolderName, setDriveFolderName] = useState(initialGallery?.drive_folder_name ?? "");
  const [driveLinkInput, setDriveLinkInput] = useState("");
  const [resolvingLink, setResolvingLink] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [coverFileId, setCoverFileId] = useState<string | null>(
    initialGallery?.cover_photo_file_id ?? null
  );
  const [focalX, setFocalX] = useState(initialGallery?.cover_focal_x ?? 50);
  const [focalY, setFocalY] = useState(initialGallery?.cover_focal_y ?? 50);
  const [theme, setTheme] = useState<ThemeMode>(initialGallery?.theme ?? "light");
  const [isPublic, setIsPublic] = useState(initialGallery?.is_public ?? false);
  const [allowDownload, setAllowDownload] = useState(initialGallery?.allow_download ?? true);
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [expiresAt, setExpiresAt] = useState(
    initialGallery?.expires_at ? initialGallery.expires_at.slice(0, 10) : ""
  );
  const [externalDownloadUrl, setExternalDownloadUrl] = useState(
    initialGallery?.external_download_url ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [coverSetFilter, setCoverSetFilter] = useState<string>("all");
  const [coverSearch, setCoverSearch] = useState("");
  const [coverVisibleCount, setCoverVisibleCount] = useState(48);

  const filteredCoverPhotos = useMemo(() => {
    const photos = initialGallery?.photos ?? [];
    const q = coverSearch.trim().toLowerCase();
    return photos.filter((photo) => {
      if (coverSetFilter !== "all" && photo.set_id !== coverSetFilter) return false;
      if (q && !photo.filename.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [initialGallery?.photos, coverSetFilter, coverSearch]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      const candidate = toSlug(val);
      if (candidate) setSlug(candidate);
    }
  };

  const applySelectedFolder = (folder: DriveFolderItem) => {
    setDriveFolderId(folder.id);
    setDriveFolderName(folder.name);
    if (!title) {
      setTitle(folder.name);
      if (!slugEdited) {
        const candidate = toSlug(folder.name);
        if (candidate) setSlug(candidate);
      }
    }
  };

  const handleSelectFolder = (folder: DriveFolderItem) => {
    applySelectedFolder(folder);
    setDriveLinkInput("");
    setLinkError(null);
    setShowPicker(false);
  };

  const resolveFolderFromLink = async (rawLink: string): Promise<DriveFolderItem | null> => {
    const trimmed = rawLink.trim();
    if (!trimmed) {
      setLinkError("กรุณาวางลิงก์โฟลเดอร์ Google Drive ก่อน");
      return null;
    }

    setResolvingLink(true);
    setLinkError(null);
    try {
      const res = await fetch("/api/drive/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.folder) {
        setLinkError(data.error || "ไม่สามารถดึงข้อมูลโฟลเดอร์จากลิงก์นี้ได้");
        return null;
      }
      const folder = data.folder as DriveFolderItem;
      applySelectedFolder(folder);
      return folder;
    } catch {
      setLinkError("เกิดข้อผิดพลาดในการตรวจสอบลิงก์ Google Drive");
      return null;
    } finally {
      setResolvingLink(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let targetFolderId = driveFolderId;
    let targetFolderName = driveFolderName;

    if (!targetFolderId && driveLinkInput.trim()) {
      const resolved = await resolveFolderFromLink(driveLinkInput);
      if (!resolved) {
        return;
      }
      targetFolderId = resolved.id;
      targetFolderName = resolved.name;
    }

    if (!targetFolderId) {
      setFeedback({ type: "err", text: "กรุณาเลือกโฟลเดอร์หรือวางลิงก์ Google Drive ก่อน" });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      if (mode === "create") {
        const res = await fetch("/api/galleries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            subtitle: subtitle || null,
            slug,
            event_date: eventDate || null,
            drive_folder_id: targetFolderId,
            drive_folder_name: targetFolderName,
            theme,
            is_public: isPublic,
            allow_download: allowDownload,
            password: password || null,
            expires_at: expiresAt || null,
            external_download_url: externalDownloadUrl || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "err", text: data.error || "สร้างแกลเลอรีไม่สำเร็จ" });
          return;
        }
        router.push(`/admin/galleries/${data.gallery.id}`);
        router.refresh();
      } else if (initialGallery) {
        const res = await fetch(`/api/galleries/${initialGallery.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            subtitle: subtitle || null,
            slug,
            event_date: eventDate || null,
            drive_folder_id: targetFolderId,
            drive_folder_name: targetFolderName,
            cover_photo_file_id: coverFileId,
            cover_focal_x: focalX,
            cover_focal_y: focalY,
            theme,
            is_public: isPublic,
            allow_download: allowDownload,
            password: password || undefined,
            clear_password: clearPassword,
            expires_at: expiresAt || null,
            external_download_url: externalDownloadUrl || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "err", text: data.error || "บันทึกการแก้ไขไม่สำเร็จ" });
          return;
        }
        setPassword("");
        setClearPassword(false);
        setFeedback({ type: "ok", text: "บันทึกการตั้งค่าแกลเลอรีเรียบร้อยแล้ว" });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async () => {
    if (!initialGallery) return;
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/galleries/${initialGallery.id}/sync`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "ซิงก์ไม่สำเร็จ" });
        return;
      }
      setFeedback({
        type: "ok",
        text: `ซิงก์สำเร็จ: พบ ${data.setCount} หมวดหมู่, ${data.photoCount} ภาพ`,
      });
      router.refresh();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้ารายการ</span>
          </Link>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            {mode === "create" ? "สร้างแกลเลอรีใหม่" : `แก้ไข: ${initialGallery?.title}`}
          </h1>
        </div>

        {mode === "edit" && initialGallery && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={handleSync}
              className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium transition hover:border-[var(--accent)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "กำลังซิงก์..." : "ซิงก์ภาพจาก Google Drive"}</span>
            </button>
            <Link
              href={`/g/${slug}`}
              target="_blank"
              className="border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
            >
              เปิดดูหน้าลูกค้า ↗
            </Link>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-500"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Drive Folder Selection */}
          <div className="border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              1. Google Drive Folder
            </h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {driveFolderName || "ยังไม่ได้เลือกโฟลเดอร์"}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                  {driveFolderId ? `Folder ID: ${driveFolderId}` : "เลือกโฟลเดอร์งานจาก Google Drive"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="inline-flex items-center gap-2 bg-[var(--text)] px-4 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90"
              >
                <FolderSearch className="h-3.5 w-3.5" />
                <span>เลือกโฟลเดอร์ Drive</span>
              </button>
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <label className="block text-xs font-medium text-[var(--muted)]">
                หรือวางลิงก์โฟลเดอร์ Google Drive / Folder ID
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="text"
                    value={driveLinkInput}
                    onChange={(e) => {
                      setDriveLinkInput(e.target.value);
                      if (linkError) setLinkError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void resolveFolderFromLink(driveLinkInput);
                      }
                    }}
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="w-full border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <button
                  type="button"
                  disabled={resolvingLink || !driveLinkInput.trim()}
                  onClick={() => resolveFolderFromLink(driveLinkInput)}
                  className="inline-flex items-center justify-center gap-1.5 border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium transition hover:border-[var(--accent)] disabled:opacity-50"
                >
                  {resolvingLink && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{resolvingLink ? "กำลังตรวจสอบ..." : "ดึงโฟลเดอร์"}</span>
                </button>
              </div>
              {linkError && (
                <p className="mt-2 text-xs text-red-500">{linkError}</p>
              )}
            </div>
          </div>

          {/* Gallery Metadata */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              2. ข้อมูลแกลเลอรี (Gallery Details)
            </h2>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ชื่องาน / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="เช่น Ploy & Non — The Glasshouse Wedding"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                คำบรรยายรอง / Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="เช่น Bangkok · 14 November 2026"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ลิงก์ URL (Slug) *
                </label>
                <div className="mt-1.5 flex items-center border border-[var(--border)] bg-[var(--bg)]">
                  <span className="border-r border-[var(--border)] px-3 py-2.5 text-xs text-[var(--muted)]">
                    /g/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(toSlug(e.target.value));
                    }}
                    placeholder="ploy-non-wedding"
                    className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  วันที่ถ่าย / Event Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>

          {/* Access, Theme & Download Controls */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              3. ธีม สิทธิ์การเข้าดู และการดาวน์โหลด
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ธีมเริ่มต้นของแกลเลอรีนี้
                </label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as ThemeMode)}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                >
                  <option value="light">Light Editorial (โทนสว่าง)</option>
                  <option value="dark">Dark Cinema (โทนมืด)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  วันหมดอายุลิงก์ (ไม่บังคับ)
                </label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <span className="block font-medium">แสดงบนหน้าแรก (Public Showcase)</span>
                  <span className="mt-0.5 block text-[var(--muted)]">
                    ถ้าไม่ติ๊ก จะเข้าได้เฉพาะคนที่มีลิงก์
                  </span>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs">
                <input
                  type="checkbox"
                  checked={allowDownload}
                  onChange={(e) => setAllowDownload(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <span className="block font-medium">อนุญาตให้ดาวน์โหลด (Download)</span>
                  <span className="mt-0.5 block text-[var(--muted)]">
                    เปิดปุ่มดาวน์โหลดเดี่ยวและดาวน์โหลด ZIP
                  </span>
                </div>
              </label>
            </div>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  {initialGallery?.has_password
                    ? "เปลี่ยนรหัสผ่านเข้าดู (เว้นว่างถ้าไม่เปลี่ยน)"
                    : "ตั้งรหัสผ่านเข้าดู (ไม่บังคับ)"}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (e.target.value) setClearPassword(false);
                  }}
                  placeholder="••••••••"
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
                {initialGallery?.has_password && (
                  <label className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--muted)]">
                    <input
                      type="checkbox"
                      checked={clearPassword}
                      onChange={(e) => {
                        setClearPassword(e.target.checked);
                        if (e.target.checked) setPassword("");
                      }}
                    />
                    <span>ลบรหัสผ่านออก (เปิดดูได้โดยไม่ต้องใส่รหัส)</span>
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ลิงก์ดาวน์โหลดสำรองภายนอก (Optional)
                </label>
                <input
                  type="url"
                  value={externalDownloadUrl}
                  onChange={(e) => setExternalDownloadUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[var(--text)] px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>
                {mode === "create" ? "สร้างและซิงก์ภาพทันที" : "บันทึกการเปลี่ยนแปลง"}
              </span>
            </button>
          </div>
        </div>

        {/* Cover & Focal Point Picker (Edit Mode) */}
        <div className="space-y-6 lg:col-span-5">
          {mode === "edit" && initialGallery ? (
            <div className="border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
                ภาพปก &amp; จุดโฟกัส (Cover &amp; Focal Point)
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                คลิกบนภาพตัวอย่างด้านล่างเพื่อตั้งจุดโฟกัส ({focalX}% / {focalY}%)
              </p>

              {coverFileId ? (
                <div
                  className="relative mt-4 aspect-[16/10] cursor-crosshair overflow-hidden border border-[var(--border)] bg-black"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                    setFocalX(Math.max(0, Math.min(100, x)));
                    setFocalY(Math.max(0, Math.min(100, y)));
                  }}
                >
                  <img
                    src={`/api/media/${encodeURIComponent(
                      initialGallery.slug
                    )}/${encodeURIComponent(coverFileId)}?variant=view`}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                    style={{ objectPosition: `${focalX}% ${focalY}%` }}
                  />
                  <div
                    className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--accent)]/80 shadow"
                    style={{ left: `${focalX}%`, top: `${focalY}%` }}
                  />
                </div>
              ) : (
                <div className="mt-4 border border-dashed border-[var(--border)] py-12 text-center text-xs text-[var(--muted)]">
                  ยังไม่มีภาพปก (กดเลือกจากรายการภาพด้านล่าง)
                </div>
              )}

              {initialGallery.photos.length > 0 && (
                <div className="mt-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[var(--muted)]">
                      เลือกภาพปกจากในแกลเลอรี (แสดง{" "}
                      {Math.min(coverVisibleCount, filteredCoverPhotos.length)} /{" "}
                      {filteredCoverPhotos.length} ภาพ
                      {filteredCoverPhotos.length !== initialGallery.photos.length
                        ? ` จากทั้งหมด ${initialGallery.photos.length}`
                        : ""}
                      )
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    {initialGallery.sets.length > 1 && (
                      <select
                        value={coverSetFilter}
                        onChange={(e) => {
                          setCoverSetFilter(e.target.value);
                          setCoverVisibleCount(48);
                        }}
                        className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)]"
                      >
                        <option value="all">
                          ทุกหมวด ({initialGallery.photos.length})
                        </option>
                        {initialGallery.sets.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.photo_count})
                          </option>
                        ))}
                      </select>
                    )}

                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
                      <input
                        type="text"
                        value={coverSearch}
                        onChange={(e) => {
                          setCoverSearch(e.target.value);
                          setCoverVisibleCount(48);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.preventDefault();
                        }}
                        placeholder="ค้นหาชื่อไฟล์ภาพ..."
                        className="w-full border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>

                  {filteredCoverPhotos.length === 0 ? (
                    <div className="border border-dashed border-[var(--border)] py-8 text-center text-xs text-[var(--muted)]">
                      ไม่พบภาพที่ตรงกับเงื่อนไข
                    </div>
                  ) : (
                    <>
                      <div className="grid max-h-96 grid-cols-4 gap-2 overflow-y-auto pr-1">
                        {filteredCoverPhotos.slice(0, coverVisibleCount).map((photo) => {
                          const active = coverFileId === photo.drive_file_id;
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              title={photo.filename}
                              onClick={() => setCoverFileId(photo.drive_file_id)}
                              className={`relative aspect-square overflow-hidden border-2 transition ${
                                active
                                  ? "border-[var(--accent)]"
                                  : "border-transparent opacity-80 hover:opacity-100"
                              }`}
                            >
                              <img
                                src={`/api/media/${encodeURIComponent(
                                  initialGallery.slug
                                )}/${encodeURIComponent(photo.drive_file_id)}?variant=thumb`}
                                alt={photo.filename}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                              {active && (
                                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {coverVisibleCount < filteredCoverPhotos.length && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setCoverVisibleCount((c) => c + 48)}
                            className="border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs transition hover:border-[var(--accent)]"
                          >
                            โหลดเพิ่ม (+48)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCoverVisibleCount(filteredCoverPhotos.length)
                            }
                            className="border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
                          >
                            แสดงทั้งหมด ({filteredCoverPhotos.length} ภาพ)
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="border border-[var(--border)] bg-[var(--surface)] p-6 text-xs leading-relaxed text-[var(--muted)]">
              <p className="font-medium text-[var(--text)]">
                เคล็ดลับการจัดระเบียบโฟลเดอร์ใน Google Drive
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-4">
                <li>
                  สร้าง 1 โฟลเดอร์หลักต่องาน (เช่น <code>2026-11-14 Ploy &amp; Non</code>)
                </li>
                <li>
                  หากต้องการแบ่งหมวดหมู่ในแกลเลอรี ให้สร้างโฟลเดอร์ย่อยไว้ข้างใน (เช่น{" "}
                  <code>01 พิธีเช้า</code>, <code>02 งานเลี้ยงเย็น</code>) ระบบจะสร้างแถบแท็บให้อัตโนมัติ
                </li>
                <li>
                  โฟลเดอร์ใน Google Drive สามารถตั้งเป็น Private ได้ตามปกติ ไม่ต้องเปิดแชร์สาธารณะ
                </li>
              </ul>
            </div>
          )}
        </div>
      </form>

      {showPicker && (
        <DriveFolderPicker
          onSelect={handleSelectFolder}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
