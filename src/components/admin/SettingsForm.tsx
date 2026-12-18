"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Images,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { InvitationPhotoPickerModal } from "@/components/admin/InvitationPhotoPickerModal";
import { parseHeroSlides } from "@/lib/hero-slides";
import {
  DEFAULT_ABOUT_PROFILE,
  getStudioMediaUrl,
} from "@/lib/studio-content-defaults";
import type {
  AboutStatItem,
  AdminPhotoItem,
  HeroSlide,
  InvitationMediaItem,
  Locale,
  StudioSettings,
  ThemeMode,
} from "@/lib/types";

interface SettingsFormProps {
  initialSettings: StudioSettings;
  driveStatus: {
    connected: boolean;
    accountEmail: string | null;
    updatedAt: string | null;
  };
}

interface GalleryFilterOption {
  id: string;
  slug: string;
  title: string;
  photo_count: number;
}

export function SettingsForm({ initialSettings, driveStatus }: SettingsFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    studio_name_th: initialSettings.studio_name_th,
    studio_name_en: initialSettings.studio_name_en,
    tagline_th: initialSettings.tagline_th,
    tagline_en: initialSettings.tagline_en,
    logo_url: initialSettings.logo_url ?? "",
    about_name: initialSettings.about_name ?? DEFAULT_ABOUT_PROFILE.about_name,
    about_role: initialSettings.about_role ?? DEFAULT_ABOUT_PROFILE.about_role,
    about_bio: initialSettings.about_bio ?? DEFAULT_ABOUT_PROFILE.about_bio,
    contact_line: initialSettings.contact_line ?? "",
    contact_ig: initialSettings.contact_ig ?? "",
    contact_fb: initialSettings.contact_fb ?? "",
    contact_email: initialSettings.contact_email ?? "",
    contact_phone: initialSettings.contact_phone ?? "",
    default_locale: initialSettings.default_locale as Locale,
    default_theme: initialSettings.default_theme as ThemeMode,
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() =>
    parseHeroSlides(initialSettings.hero_image_url)
  );
  const [aboutPortrait, setAboutPortrait] = useState<InvitationMediaItem | null>(
    initialSettings.about_portrait ?? DEFAULT_ABOUT_PROFILE.about_portrait
  );
  const [aboutPortraitUrlInput, setAboutPortraitUrlInput] = useState("");
  const [showPortraitPicker, setShowPortraitPicker] = useState(false);
  const [aboutStats, setAboutStats] = useState<AboutStatItem[]>(
    initialSettings.about_stats && initialSettings.about_stats.length > 0
      ? initialSettings.about_stats
      : DEFAULT_ABOUT_PROFILE.about_stats
  );
  const [customSlideUrl, setCustomSlideUrl] = useState("");
  const [showPhotoBrowser, setShowPhotoBrowser] = useState(false);

  const [allPhotos, setAllPhotos] = useState<AdminPhotoItem[]>([]);
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [galleryOptions, setGalleryOptions] = useState<GalleryFilterOption[]>([]);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [photoSearch, setPhotoSearch] = useState("");
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadPhotos = useCallback(
    async (opts: { offset: number; append: boolean; galleryId: string; q: string }) => {
      setLoadingPhotos(true);
      setPhotoError(null);
      try {
        const params = new URLSearchParams({
          galleryId: opts.galleryId,
          offset: String(opts.offset),
          limit: "48",
        });
        if (opts.q.trim()) {
          params.set("q", opts.q.trim());
        }
        const res = await fetch(`/api/admin/photos?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          setPhotoError(data.error || "ไม่สามารถโหลดรายการภาพได้");
          return;
        }
        setTotalPhotos(data.total || 0);
        if (Array.isArray(data.galleries)) {
          setGalleryOptions(data.galleries);
        }
        const nextPhotos = (data.photos || []) as AdminPhotoItem[];
        setAllPhotos((prev) => (opts.append ? [...prev, ...nextPhotos] : nextPhotos));
      } catch {
        setPhotoError("เกิดข้อผิดพลาดในการโหลดรายการภาพ");
      } finally {
        setLoadingPhotos(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!showPhotoBrowser) return;
    void loadPhotos({
      offset: 0,
      append: false,
      galleryId: galleryFilter,
      q: photoSearch,
    });
  }, [showPhotoBrowser, galleryFilter, photoSearch, loadPhotos]);

  const getAdminSlideThumb = (slide: HeroSlide): string => {
    if (slide.type === "url") return slide.url || "";
    if (slide.gallerySlug && slide.fileId) {
      return `/api/media/${encodeURIComponent(slide.gallerySlug)}/${encodeURIComponent(
        slide.fileId
      )}?variant=thumb`;
    }
    if (slide.fileId) {
      return `/api/media/hero/${encodeURIComponent(slide.fileId)}?variant=thumb`;
    }
    return "";
  };

  const getSelectedSlideIndex = (fileId: string): number =>
    heroSlides.findIndex((s) => s.type === "drive" && s.fileId === fileId);

  const toggleDrivePhotoSlide = (photo: AdminPhotoItem) => {
    setHeroSlides((prev) => {
      const existingIdx = prev.findIndex(
        (s) => s.type === "drive" && s.fileId === photo.drive_file_id
      );
      if (existingIdx >= 0) {
        return prev.filter((_, idx) => idx !== existingIdx);
      }
      if (prev.length >= 30) {
        setFeedback({ type: "err", text: "เลือกภาพสไลด์โชว์ได้สูงสุด 30 ภาพ" });
        return prev;
      }
      return [
        ...prev,
        {
          type: "drive",
          fileId: photo.drive_file_id,
          gallerySlug: photo.gallery_slug,
          filename: photo.filename,
        },
      ];
    });
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    setHeroSlides((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  };

  const removeSlide = (index: number) => {
    setHeroSlides((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addCustomUrlSlide = () => {
    const trimmed = customSlideUrl.trim();
    if (!trimmed) return;
    if (heroSlides.length >= 30) {
      setFeedback({ type: "err", text: "เลือกภาพสไลด์โชว์ได้สูงสุด 30 ภาพ" });
      return;
    }
    setHeroSlides((prev) => [...prev, { type: "url", url: trimmed }]);
    setCustomSlideUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          hero_slides: heroSlides,
          about_portrait: aboutPortrait,
          about_stats: aboutStats.filter(
            (s) => s.label.trim().length > 0 && s.value.trim().length > 0
          ),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "บันทึกการตั้งค่าไม่สำเร็จ" });
        return;
      }
      setFeedback({ type: "ok", text: "บันทึกการตั้งค่าสตูดิโอและสไลด์โชว์หน้าแรกเรียบร้อยแล้ว" });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-normal">ตั้งค่าสตูดิโอ &amp; Google Drive</h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          จัดการชื่อแบรนด์ ช่องทางติดต่อ ภาพสไลด์โชว์หน้าแรก และสถานะการเชื่อมต่อ Google Drive
        </p>
      </div>

      {/* Drive Connection Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border)] bg-[var(--surface)] p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
            Google Drive OAuth 2.0
          </p>
          {driveStatus.connected ? (
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>เชื่อมต่อกับบัญชี: {driveStatus.accountEmail}</span>
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">ยังไม่ได้เชื่อมต่อบัญชี Google Drive</p>
          )}
        </div>
        <a
          href="/api/auth/google"
          className="inline-flex items-center gap-2 border border-[var(--border)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            {driveStatus.connected ? "เปลี่ยน / เชื่อมต่อ Google Drive ใหม่" : "เชื่อมต่อ Google Drive"}
          </span>
        </a>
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

      <form
        onSubmit={handleSubmit}
        className="space-y-6 border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ชื่อสตูดิโอ (ไทย) *</label>
            <input
              type="text"
              required
              value={form.studio_name_th}
              onChange={(e) => setForm({ ...form, studio_name_th: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Studio Name (EN) *</label>
            <input
              type="text"
              required
              value={form.studio_name_en}
              onChange={(e) => setForm({ ...form, studio_name_en: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">คำโปรย (ไทย)</label>
            <input
              type="text"
              value={form.tagline_th}
              onChange={(e) => setForm({ ...form, tagline_th: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Tagline (EN)</label>
            <input
              type="text"
              value={form.tagline_en}
              onChange={(e) => setForm({ ...form, tagline_en: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--muted)]">Logo URL (ไม่บังคับ)</label>
          <input
            type="text"
            value={form.logo_url}
            onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            placeholder="/logo.png หรือ https://..."
            className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>

        {/* Hero Cover Slideshow Manager */}
        <div className="space-y-4 border border-[var(--border)] bg-[var(--bg)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
                ภาพสไลด์โชว์ Hero Cover หน้าแรก ({heroSlides.length} ภาพ)
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                เลือกภาพจากแกลเลอรีทั้งหมดในระบบเพื่อแสดงเป็นสไลด์โชว์หน้าแรก (หากเว้นว่าง ระบบจะใช้ภาพปกแกลเลอรี Public ล่าสุดอัตโนมัติ)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {heroSlides.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHeroSlides([])}
                  className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs text-red-500 hover:border-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>ล้างทั้งหมด</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPhotoBrowser((prev) => !prev)}
                className="inline-flex items-center gap-1.5 bg-[var(--text)] px-4 py-2 text-xs font-medium text-[var(--bg)] transition hover:opacity-90"
              >
                <Images className="h-3.5 w-3.5" />
                <span>{showPhotoBrowser ? "ซ่อนคลังภาพ" : "เลือกภาพจากแกลเลอรีทั้งหมด"}</span>
              </button>
            </div>
          </div>

          {/* Selected Slides Preview & Reordering */}
          {heroSlides.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {heroSlides.map((slide, idx) => (
                <div
                  key={`${slide.fileId || slide.url}-${idx}`}
                  className="group relative border border-[var(--border)] bg-[var(--surface)] p-1.5"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-black/10">
                    <img
                      src={getAdminSlideThumb(slide)}
                      alt={slide.filename || `Slide ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      aria-label="Remove slide"
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white transition hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] text-[var(--muted)]">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSlide(idx, -1)}
                      className="border border-[var(--border)] px-1.5 py-0.5 hover:border-[var(--accent)] disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <span className="truncate px-1">
                      {slide.filename || slide.url || `Slide ${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      disabled={idx === heroSlides.length - 1}
                      onClick={() => moveSlide(idx, 1)}
                      className="border border-[var(--border)] px-1.5 py-0.5 hover:border-[var(--accent)] disabled:opacity-30"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Custom Image URL */}
          <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3 sm:flex-row">
            <input
              type="text"
              value={customSlideUrl}
              onChange={(e) => setCustomSlideUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomUrlSlide();
                }
              }}
              placeholder="หรือเพิ่มลิงก์ภาพภายนอก (https://...)"
              className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              disabled={!customSlideUrl.trim()}
              onClick={addCustomUrlSlide}
              className="inline-flex items-center justify-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>เพิ่ม URL</span>
            </button>
          </div>

          {/* All Photos Browser Across Galleries */}
          {showPhotoBrowser && (
            <div className="space-y-3 border-t border-[var(--border)] pt-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={galleryFilter}
                  onChange={(e) => setGalleryFilter(e.target.value)}
                  className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                >
                  <option value="all">ทุกแกลเลอรี ({totalPhotos > 0 ? totalPhotos : "..."})</option>
                  {galleryOptions.map((gal) => (
                    <option key={gal.id} value={gal.id}>
                      {gal.title} ({gal.photo_count})
                    </option>
                  ))}
                </select>

                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="text"
                    value={photoSearch}
                    onChange={(e) => setPhotoSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.preventDefault();
                    }}
                    placeholder="ค้นหาชื่อไฟล์ภาพ..."
                    className="w-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {photoError ? (
                <div className="border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
                  {photoError}
                </div>
              ) : loadingPhotos && allPhotos.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-xs text-[var(--muted)]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>กำลังโหลดภาพจากทุกแกลเลอรี...</span>
                </div>
              ) : allPhotos.length === 0 ? (
                <div className="border border-dashed border-[var(--border)] py-10 text-center text-xs text-[var(--muted)]">
                  ไม่พบภาพในระบบ (กรุณาสร้างและซิงก์แกลเลอรีจาก Google Drive ก่อน)
                </div>
              ) : (
                <>
                  <p className="text-[11px] text-[var(--muted)]">
                    คลิกที่ภาพเพื่อเพิ่ม/นำออกจากสไลด์โชว์ (กำลังแสดง {allPhotos.length} จาก {totalPhotos} ภาพ)
                  </p>

                  <div className="grid max-h-96 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5 md:grid-cols-6">
                    {allPhotos.map((photo) => {
                      const selectedIdx = getSelectedSlideIndex(photo.drive_file_id);
                      const isSelected = selectedIdx >= 0;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          title={`${photo.gallery_title} — ${photo.filename}`}
                          onClick={() => toggleDrivePhotoSlide(photo)}
                          className={`group relative aspect-square overflow-hidden border-2 transition ${
                            isSelected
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
                          {isSelected && (
                            <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-semibold text-white shadow">
                              {selectedIdx + 1}
                            </span>
                          )}
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-black/65 px-1.5 py-0.5 text-[9px] text-white opacity-0 transition group-hover:opacity-100">
                            {photo.filename}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {allPhotos.length < totalPhotos && (
                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={loadingPhotos}
                        onClick={() =>
                          loadPhotos({
                            offset: allPhotos.length,
                            append: true,
                            galleryId: galleryFilter,
                            q: photoSearch,
                          })
                        }
                        className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50"
                      >
                        {loadingPhotos && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span>โหลดเพิ่ม (+48)</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Photographer About Profile */}
        <div className="space-y-4 border border-[var(--border)] bg-[var(--bg)] p-5">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              แนะนำตัวช่างภาพ (About Photographer หน้าแรก)
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ชื่อช่างภาพ / ชื่อเรียก
              </label>
              <input
                type="text"
                value={form.about_name}
                onChange={(e) => setForm({ ...form, about_name: e.target.value })}
                placeholder="เช่น ช่างภาพประจำ เห็นภาพสตูดิโอ"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ตำแหน่ง / สไตล์การถ่าย
              </label>
              <input
                type="text"
                value={form.about_role}
                onChange={(e) => setForm({ ...form, about_role: e.target.value })}
                placeholder="Lead Photographer & Visual Storyteller"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">
              ประวัติ &amp; แนวทางการถ่ายภาพ
            </label>
            <textarea
              rows={3}
              value={form.about_bio}
              onChange={(e) => setForm({ ...form, about_bio: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Portrait Image Picker */}
          <div className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text)]">
                รูปโปรไฟล์ช่างภาพ
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {aboutPortrait && (
                  <button
                    type="button"
                    onClick={() => setAboutPortrait(null)}
                    className="border border-[var(--border)] px-3 py-1.5 text-xs text-red-500 hover:border-red-400"
                  >
                    ลบรูป
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPortraitPicker(true)}
                  className="inline-flex items-center gap-1.5 bg-[var(--text)] px-3.5 py-1.5 text-xs font-medium text-[var(--bg)] hover:opacity-90"
                >
                  <Images className="h-3.5 w-3.5" />
                  <span>เลือกภาพจาก Google Drive</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {getStudioMediaUrl(aboutPortrait, "thumb") && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getStudioMediaUrl(aboutPortrait, "thumb")!}
                  alt="Photographer portrait preview"
                  className="h-24 w-20 border border-[var(--border)] object-cover"
                />
              )}
              <div className="flex flex-1 gap-2">
                <input
                  type="url"
                  value={aboutPortraitUrlInput}
                  onChange={(e) => setAboutPortraitUrlInput(e.target.value)}
                  placeholder="หรือวาง URL รูปโปรไฟล์ (https://...)"
                  className="flex-1 border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = aboutPortraitUrlInput.trim();
                    if (!clean) return;
                    setAboutPortrait({
                      type: "url",
                      url: clean,
                      filename: "Photographer Portrait",
                    });
                    setAboutPortraitUrlInput("");
                  }}
                  className="border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)]"
                >
                  ใช้ URL
                </button>
              </div>
            </div>
          </div>

          {/* Stats / Highlights */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--muted)]">
                จุดเด่น / ตัวเลขสถิติ (แสดงสูงสุด 4–6 ช่อง)
              </label>
              <button
                type="button"
                onClick={() =>
                  setAboutStats((prev) => [
                    ...prev,
                    { label: "หัวข้อใหม่", value: "รายละเอียด" },
                  ])
                }
                className="inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs hover:border-[var(--accent)]"
              >
                <Plus className="h-3 w-3" />
                <span>เพิ่มรายการ</span>
              </button>
            </div>

            {aboutStats.map((stat, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...aboutStats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setAboutStats(next);
                  }}
                  placeholder="เช่น 7+ ปี"
                  className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs sm:col-span-5"
                />
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...aboutStats];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setAboutStats(next);
                  }}
                  placeholder="เช่น ประสบการณ์ถ่ายภาพ"
                  className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAboutStats((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="flex items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-red-500 hover:border-red-400 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">LINE ID / URL</label>
            <input
              type="text"
              value={form.contact_line}
              onChange={(e) => setForm({ ...form, contact_line: e.target.value })}
              placeholder="@henpabstudio"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Instagram</label>
            <input
              type="text"
              value={form.contact_ig}
              onChange={(e) => setForm({ ...form, contact_ig: e.target.value })}
              placeholder="@henpab.studio"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Facebook Page</label>
            <input
              type="text"
              value={form.contact_fb}
              onChange={(e) => setForm({ ...form, contact_fb: e.target.value })}
              placeholder="HENPAB STUDIO"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Email</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">เบอร์โทร / Phone</label>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ภาษาเริ่มต้น</label>
            <select
              value={form.default_locale}
              onChange={(e) => setForm({ ...form, default_locale: e.target.value as Locale })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="th">ไทย (TH)</option>
              <option value="en">English (EN)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ธีมเริ่มต้นหน้าแรก</label>
            <select
              value={form.default_theme}
              onChange={(e) => setForm({ ...form, default_theme: e.target.value as ThemeMode })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="light">Light Editorial</option>
              <option value="dark">Dark Cinema</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>บันทึกการตั้งค่า</span>
          </button>
        </div>
      </form>

      {showPortraitPicker && (
        <InvitationPhotoPickerModal
          mode="single"
          selectedItems={aboutPortrait ? [aboutPortrait] : []}
          onConfirm={(items) => {
            setAboutPortrait(items[0] || null);
            setShowPortraitPicker(false);
          }}
          onClose={() => setShowPortraitPicker(false)}
        />
      )}
    </div>
  );
}
