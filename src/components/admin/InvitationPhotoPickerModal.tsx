"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import type { AdminPhotoItem, InvitationMediaItem } from "@/lib/types";

interface GalleryFilterOption {
  id: string;
  slug: string;
  title: string;
  photo_count: number;
}

interface InvitationPhotoPickerModalProps {
  mode: "single" | "multi";
  selectedItems: InvitationMediaItem[];
  onConfirm: (items: InvitationMediaItem[]) => void;
  onClose: () => void;
}

export function InvitationPhotoPickerModal({
  mode,
  selectedItems,
  onConfirm,
  onClose,
}: InvitationPhotoPickerModalProps) {
  const [draft, setDraft] = useState<InvitationMediaItem[]>(selectedItems);
  const [photos, setPhotos] = useState<AdminPhotoItem[]>([]);
  const [total, setTotal] = useState(0);
  const [galleries, setGalleries] = useState<GalleryFilterOption[]>([]);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPhotos = useCallback(
    async (opts: { offset: number; append: boolean; galleryId: string; q: string }) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          galleryId: opts.galleryId,
          offset: String(opts.offset),
          limit: "48",
        });
        if (opts.q.trim()) params.set("q", opts.q.trim());

        const res = await fetch(`/api/admin/photos?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "ไม่สามารถโหลดรายการภาพได้");
          return;
        }
        setTotal(data.total || 0);
        if (Array.isArray(data.galleries)) setGalleries(data.galleries);
        const list = (data.photos || []) as AdminPhotoItem[];
        setPhotos((prev) => (opts.append ? [...prev, ...list] : list));
      } catch {
        setError("เกิดข้อผิดพลาดในการโหลดภาพ");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadPhotos({
      offset: 0,
      append: false,
      galleryId: galleryFilter,
      q: search,
    });
  }, [galleryFilter, search, loadPhotos]);

  const getIndex = (fileId: string) =>
    draft.findIndex((item) => item.type === "drive" && item.fileId === fileId);

  const handlePhotoClick = (photo: AdminPhotoItem) => {
    const picked: InvitationMediaItem = {
      type: "drive",
      fileId: photo.drive_file_id,
      gallerySlug: photo.gallery_slug,
      filename: photo.filename,
    };

    if (mode === "single") {
      onConfirm([picked]);
      onClose();
      return;
    }

    setDraft((prev) => {
      const idx = prev.findIndex(
        (item) => item.type === "drive" && item.fileId === photo.drive_file_id
      );
      if (idx >= 0) return prev.filter((_, i) => i !== idx);
      if (prev.length >= 24) return prev;
      return [...prev, picked];
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div>
            <h2 className="font-editorial text-2xl font-normal">
              {mode === "single"
                ? "เลือกภาพปกการ์ดเชิญจากแกลเลอรี"
                : `เลือกภาพใส่ในการ์ดเชิญ (เลือกแล้ว ${draft.length} / 24)`}
            </h2>
            <p className="text-xs text-[var(--muted)]">
              ดึงภาพจากแกลเลอรี Google Drive ที่ซิงก์ไว้แล้วในระบบ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-6 py-3 sm:flex-row">
          <select
            value={galleryFilter}
            onChange={(e) => setGalleryFilter(e.target.value)}
            className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
          >
            <option value="all">ทุกแกลเลอรี</option>
            {galleries.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.photo_count})
              </option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              placeholder="ค้นหาชื่อไฟล์ภาพ..."
              className="w-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error ? (
            <div className="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-500">
              {error}
            </div>
          ) : loading && photos.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-xs text-[var(--muted)]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              กำลังโหลดรายการภาพ...
            </div>
          ) : photos.length === 0 ? (
            <div className="py-16 text-center text-xs text-[var(--muted)]">
              ไม่พบภาพในแกลเลอรี (สามารถใส่ลิงก์ภาพภายนอกแทนได้)
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {photos.map((photo) => {
                  const idx = getIndex(photo.drive_file_id);
                  const active = idx >= 0;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      title={`${photo.gallery_title} — ${photo.filename}`}
                      onClick={() => handlePhotoClick(photo)}
                      className={`group relative aspect-square overflow-hidden border-2 transition ${
                        active
                          ? "border-[var(--accent)]"
                          : "border-transparent opacity-85 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={`/api/media/${encodeURIComponent(
                          photo.gallery_slug
                        )}/${encodeURIComponent(photo.drive_file_id)}?variant=thumb`}
                        alt={photo.filename}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {active && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-semibold text-white shadow">
                          {mode === "single" ? <Check className="h-3 w-3" /> : idx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {photos.length < total && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      loadPhotos({
                        offset: photos.length,
                        append: true,
                        galleryId: galleryFilter,
                        q: search,
                      })
                    }
                    className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>โหลดเพิ่ม (+48)</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {mode === "multi" && (
          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="border border-[var(--border)] px-4 py-2 text-xs"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm(draft);
                onClose();
              }}
              className="bg-[var(--text)] px-5 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90"
            >
              ยืนยัน ({draft.length} ภาพ)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
