"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Images,
  Loader2,
  Music,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { InvitationPhotoPickerModal } from "@/components/admin/InvitationPhotoPickerModal";
import { SCHEDULE_ICON_OPTIONS } from "@/components/invitation/ScheduleIcons";
import { INVITATION_EVENT_PRESETS } from "@/lib/invitation-presets";
import { extractYouTubeVideoId } from "@/lib/music";
import type {
  DressCodeColor,
  GallerySummary,
  InvitationEventType,
  InvitationMediaItem,
  InvitationRecord,
  InvitationRsvp,
  InvitationScheduleItem,
  InvitationTemplate,
  ScheduleIconKey,
} from "@/lib/types";

interface InvitationFormProps {
  mode: "create" | "edit";
  galleries: GallerySummary[];
  initialInvitation?: InvitationRecord;
  initialRsvps?: InvitationRsvp[];
}

const ACCENT_PRESETS = [
  "#8c7a5b",
  "#b68d65",
  "#7f8f77",
  "#9a6c73",
  "#4c5b6e",
  "#c6b08a",
  "#f4efe6",
  "#efe5dc",
];

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function getAdminThumbUrl(
  slug: string,
  media: InvitationMediaItem | null | undefined
): string | null {
  if (!media) return null;
  if (media.type === "url") return media.url || null;
  if (media.type === "drive" && media.fileId) {
    if (media.gallerySlug) {
      return `/api/media/${encodeURIComponent(media.gallerySlug)}/${encodeURIComponent(
        media.fileId
      )}?variant=thumb`;
    }
    return `/api/media/invitation/${encodeURIComponent(slug)}/${encodeURIComponent(
      media.fileId
    )}?variant=thumb`;
  }
  return null;
}

async function resizeImageToDataUrl(file: File, maxDim = 600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/webp", 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function InvitationForm({
  mode,
  galleries,
  initialInvitation,
  initialRsvps = [],
}: InvitationFormProps) {
  const router = useRouter();
  const defaultWedding = INVITATION_EVENT_PRESETS.wedding;

  const [eventType, setEventType] = useState<InvitationEventType>(
    initialInvitation?.event_type ?? "wedding"
  );
  const [template, setTemplate] = useState<InvitationTemplate>(
    initialInvitation?.template ?? "minimal"
  );
  const [accentColor, setAccentColor] = useState(
    initialInvitation?.accent_color ?? "#8c7a5b"
  );
  const [title, setTitle] = useState(initialInvitation?.title ?? "");
  const [subtitle, setSubtitle] = useState(initialInvitation?.subtitle ?? "");
  const [slug, setSlug] = useState(initialInvitation?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [hostsText, setHostsText] = useState(
    initialInvitation?.hosts_text ?? (mode === "create" ? defaultWedding.hostsPlaceholder : "")
  );
  const [greetingText, setGreetingText] = useState(
    initialInvitation?.greeting_text ?? (mode === "create" ? defaultWedding.greetingTemplate : "")
  );
  const [eventDate, setEventDate] = useState(
    initialInvitation?.event_date
      ? toLocalDateTimeInput(initialInvitation.event_date)
      : "2026-12-20T09:09"
  );
  const [eventEndTime, setEventEndTime] = useState(
    toLocalDateTimeInput(initialInvitation?.event_end_time)
  );
  const [venueName, setVenueName] = useState(initialInvitation?.venue_name ?? "");
  const [venueAddress, setVenueAddress] = useState(initialInvitation?.venue_address ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialInvitation?.google_maps_url ?? ""
  );
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState(
    initialInvitation?.google_maps_embed_url ?? ""
  );

  const [coverImage, setCoverImage] = useState<InvitationMediaItem | null>(
    initialInvitation?.cover_image ?? null
  );
  const [coverUrlInput, setCoverUrlInput] = useState("");
  const [galleryPhotos, setGalleryPhotos] = useState<InvitationMediaItem[]>(
    initialInvitation?.gallery_photos ?? []
  );
  const [linkedGallerySlug, setLinkedGallerySlug] = useState(
    initialInvitation?.linked_gallery_slug ?? ""
  );

  const [scheduleItems, setScheduleItems] = useState<InvitationScheduleItem[]>(
    initialInvitation?.schedule_items ??
      (mode === "create" ? defaultWedding.scheduleTemplate : [])
  );
  const [dressCodeNote, setDressCodeNote] = useState(
    initialInvitation?.dress_code_note ??
      (mode === "create" ? defaultWedding.dressCodeNote : "")
  );
  const [dressCodeColors, setDressCodeColors] = useState<DressCodeColor[]>(
    initialInvitation?.dress_code_colors ??
      (mode === "create" ? defaultWedding.dressCodeColors : [])
  );

  const [rsvpEnabled, setRsvpEnabled] = useState(initialInvitation?.rsvp_enabled ?? true);
  const [guestbookEnabled, setGuestbookEnabled] = useState(
    initialInvitation?.guestbook_enabled ?? true
  );
  const [giftEnabled, setGiftEnabled] = useState(initialInvitation?.gift_enabled ?? false);
  const [giftTitle, setGiftTitle] = useState(
    initialInvitation?.gift_title ?? "ร่วมแสดงความยินดีออนไลน์"
  );
  const [giftBankName, setGiftBankName] = useState(initialInvitation?.gift_bank_name ?? "");
  const [giftAccountName, setGiftAccountName] = useState(
    initialInvitation?.gift_account_name ?? ""
  );
  const [giftAccountNumber, setGiftAccountNumber] = useState(
    initialInvitation?.gift_account_number ?? ""
  );
  const [giftQrImage, setGiftQrImage] = useState(initialInvitation?.gift_qr_image ?? "");
  const [musicUrl, setMusicUrl] = useState(initialInvitation?.music_url ?? "");
  const [isPublished, setIsPublished] = useState(initialInvitation?.is_published ?? true);

  const [pickerMode, setPickerMode] = useState<"cover" | "gallery" | null>(null);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [rsvps, setRsvps] = useState<InvitationRsvp[]>(initialRsvps);
  const [copiedKey, setCopiedKey] = useState(false);

  const applyPresetTemplate = (targetType: InvitationEventType) => {
    const preset = INVITATION_EVENT_PRESETS[targetType];
    setHostsText(preset.hostsPlaceholder);
    setGreetingText(preset.greetingTemplate);
    setScheduleItems(preset.scheduleTemplate);
    setDressCodeNote(preset.dressCodeNote);
    setDressCodeColors(preset.dressCodeColors);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      const candidate = toSlug(val);
      if (candidate) setSlug(candidate);
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 600);
      setGiftQrImage(dataUrl);
    } catch {
      setFeedback({ type: "err", text: "ไม่สามารถอ่านไฟล์รูป QR Code ได้" });
    }
  };

  const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setFeedback({ type: "err", text: "ไฟล์เพลงต้องมีขนาดไม่เกิน 20 MB" });
      return;
    }

    setUploadingMusic(true);
    setFeedback(null);
    try {
      const prepRes = await fetch("/api/admin/music/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        }),
      });
      const prepData = await prepRes.json();
      if (!prepRes.ok || !prepData.signedUrl || !prepData.publicUrl) {
        setFeedback({
          type: "err",
          text: prepData.error || "ไม่สามารถเตรียมอัปโหลดไฟล์เพลงได้",
        });
        return;
      }

      const uploadRes = await fetch(prepData.signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "audio/mpeg",
          "x-upsert": "true",
        },
        body: file,
      });

      if (!uploadRes.ok) {
        setFeedback({ type: "err", text: "อัปโหลดไฟล์เพลงไม่สำเร็จ กรุณาลองใหม่" });
        return;
      }

      setMusicUrl(prepData.publicUrl);
      setFeedback({
        type: "ok",
        text: `อัปโหลดเพลง "${file.name}" เรียบร้อยแล้ว (อย่าลืมกดบันทึกการ์ดเชิญ)`,
      });
    } catch {
      setFeedback({ type: "err", text: "เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์เพลง" });
    } finally {
      setUploadingMusic(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const cleanSchedule = scheduleItems.filter(
      (item) => item.time.trim() && item.title.trim()
    );
    const cleanColors = dressCodeColors.filter((c) => c.name.trim() && c.hex.trim());

    const payload = {
      slug,
      event_type: eventType,
      template,
      accent_color: accentColor,
      title,
      subtitle: subtitle || null,
      hosts_text: hostsText || null,
      greeting_text: greetingText || null,
      event_date: new Date(eventDate).toISOString(),
      event_end_time: eventEndTime ? new Date(eventEndTime).toISOString() : null,
      venue_name: venueName || null,
      venue_address: venueAddress || null,
      google_maps_url: googleMapsUrl || null,
      google_maps_embed_url: googleMapsEmbedUrl || null,
      cover_image: coverImage,
      gallery_photos: galleryPhotos,
      linked_gallery_slug: linkedGallerySlug || null,
      schedule_items: cleanSchedule,
      dress_code_note: dressCodeNote || null,
      dress_code_colors: cleanColors,
      rsvp_enabled: rsvpEnabled,
      guestbook_enabled: guestbookEnabled,
      gift_enabled: giftEnabled,
      gift_title: giftTitle || null,
      gift_bank_name: giftBankName || null,
      gift_account_name: giftAccountName || null,
      gift_account_number: giftAccountNumber || null,
      gift_qr_image: giftQrImage || null,
      music_url: musicUrl || null,
      is_published: isPublished,
    };

    try {
      if (mode === "create") {
        const res = await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "err", text: data.error || "สร้างการ์ดเชิญไม่สำเร็จ" });
          return;
        }
        router.push(`/admin/invitations/${data.invitation.id}`);
        router.refresh();
      } else if (initialInvitation) {
        const res = await fetch(`/api/invitations/${initialInvitation.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ type: "err", text: data.error || "บันทึกการแก้ไขไม่สำเร็จ" });
          return;
        }
        setFeedback({ type: "ok", text: "บันทึกการ์ดเชิญเรียบร้อยแล้ว" });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRsvp = async (rsvpId: string) => {
    if (!initialInvitation) return;
    const res = await fetch(
      `/api/invitations/${initialInvitation.id}/rsvps?rsvpId=${encodeURIComponent(rsvpId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setRsvps((prev) => prev.filter((r) => r.id !== rsvpId));
    }
  };

  const coverThumb = getAdminThumbUrl(slug || "draft", coverImage);
  const attendingTotal = rsvps
    .filter((r) => r.attending === "yes")
    .reduce((sum, r) => sum + (r.guest_count || 1), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/invitations"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้ารายการการ์ดเชิญ</span>
          </Link>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            {mode === "create"
              ? "สร้างการ์ดเชิญออนไลน์ใหม่"
              : `แก้ไขการ์ด: ${initialInvitation?.title}`}
          </h1>
        </div>

        {mode === "edit" && initialInvitation && (
          <Link
            href={`/invite/${slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
          >
            <span>เปิดดูการ์ดเชิญ</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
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
        {/* Main Left Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Event Type & Template */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
                1. ประเภทงาน &amp; เทมเพลตการ์ดเชิญ
              </h2>
              <button
                type="button"
                onClick={() => applyPresetTemplate(eventType)}
                className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs hover:border-[var(--accent)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>เติมข้อความ/กำหนดการตัวอย่างตามประเภทงาน</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(INVITATION_EVENT_PRESETS) as InvitationEventType[]).map(
                (typeKey) => {
                  const p = INVITATION_EVENT_PRESETS[typeKey];
                  const active = eventType === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setEventType(typeKey)}
                      className={`border px-3 py-2.5 text-left text-xs transition ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)]/10 font-medium"
                          : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)]"
                      }`}
                    >
                      <span className="block">{p.labelTh}</span>
                      <span className="block text-[10px] opacity-75">{p.labelEn}</span>
                    </button>
                  );
                }
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                เลือกสไตล์เทมเพลต
              </label>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    key: "minimal" as const,
                    name: "Minimal Editorial",
                    desc: "คลีนเรียบหรู สไตล์นิตยสาร",
                  },
                  {
                    key: "romantic" as const,
                    name: "Romantic Ivory",
                    desc: "กรอบโค้ง Arch โรแมนติก",
                  },
                  {
                    key: "dark" as const,
                    name: "Modern Dark Luxe",
                    desc: "โทนดำ-ทอง ขับภาพให้เด่น",
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => setTemplate(tpl.key)}
                    className={`border p-3 text-left text-xs transition ${
                      template === tpl.key
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--border)] hover:border-[var(--accent)]"
                    }`}
                  >
                    <span className="block font-medium">{tpl.name}</span>
                    <span className="mt-0.5 block text-[11px] text-[var(--muted)]">
                      {tpl.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                สีธีมหลัก &amp; สีพื้นหลังการ์ด (Theme Background Color)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccentColor(hex)}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      accentColor.toLowerCase() === hex.toLowerCase()
                        ? "scale-110 border-[var(--text)]"
                        : "border-[var(--border)]"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer border border-[var(--border)] bg-transparent p-0.5"
                />
                <span className="font-mono text-xs text-[var(--muted)]">{accentColor}</span>
              </div>
            </div>
          </div>

          {/* 2. Basic Info & Hosts */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              2. ข้อมูลงานและคำเชิญ
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ชื่องาน / ชื่อบ่าวสาว *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder={INVITATION_EVENT_PRESETS[eventType].titlePlaceholder}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ลิงก์การ์ด (/invite/...) *
                </label>
                <div className="mt-1.5 flex items-center border border-[var(--border)] bg-[var(--bg)]">
                  <span className="border-r border-[var(--border)] px-3 py-2.5 text-xs text-[var(--muted)]">
                    /invite/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(toSlug(e.target.value));
                    }}
                    placeholder="ploy-non"
                    className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                คำโปรยรอง (Subtitle)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder={INVITATION_EVENT_PRESETS[eventType].subtitlePlaceholder}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  วันและเวลาเริ่มงาน *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  เวลาสิ้นสุด (ไม่บังคับ)
                </label>
                <input
                  type="datetime-local"
                  value={eventEndTime}
                  onChange={(e) => setEventEndTime(e.target.value)}
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                รายชื่อเจ้าภาพ / ผู้ใหญ่ทั้งสองฝ่าย
              </label>
              <textarea
                rows={2}
                value={hostsText}
                onChange={(e) => setHostsText(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ข้อความเชิญ
              </label>
              <textarea
                rows={3}
                value={greetingText}
                onChange={(e) => setGreetingText(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* 3. Schedule & Dress Code */}
          <div className="space-y-5 border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
                3. กำหนดการ &amp; Dress Code
              </h2>
              <button
                type="button"
                onClick={() =>
                  setScheduleItems((prev) => [
                    ...prev,
                    { time: "10:00", title: "", detail: "", icon: "auto" },
                  ])
                }
                className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มกำหนดการ</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {scheduleItems.map((item, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={item.time}
                    onChange={(e) => {
                      const next = [...scheduleItems];
                      next[idx] = { ...next[idx], time: e.target.value };
                      setScheduleItems(next);
                    }}
                    placeholder="09:09"
                    className="border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:col-span-2"
                  />
                  <select
                    value={item.icon || "auto"}
                    onChange={(e) => {
                      const next = [...scheduleItems];
                      next[idx] = {
                        ...next[idx],
                        icon: e.target.value as ScheduleIconKey,
                      };
                      setScheduleItems(next);
                    }}
                    aria-label="ไอคอนกำหนดการ"
                    className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs sm:col-span-3"
                  >
                    {SCHEDULE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...scheduleItems];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setScheduleItems(next);
                    }}
                    placeholder="ชื่อพิธี / กิจกรรม"
                    className="border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={item.detail || ""}
                    onChange={(e) => {
                      const next = [...scheduleItems];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      setScheduleItems(next);
                    }}
                    placeholder="รายละเอียดเพิ่มเติม"
                    className="border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setScheduleItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="flex items-center justify-center border border-[var(--border)] px-2 py-2 text-red-500 hover:border-red-400 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[var(--muted)]">
                  ธีมสีการแต่งกาย (Dress Code)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDressCodeColors((prev) => [
                      ...prev,
                      { name: "Champagne", hex: "#D6C5AD" },
                    ])
                  }
                  className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--accent)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>เพิ่มสี</span>
                </button>
              </div>
              <input
                type="text"
                value={dressCodeNote}
                onChange={(e) => setDressCodeNote(e.target.value)}
                placeholder="คำอธิบายธีมสีชุด..."
                className="mt-2 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {dressCodeColors.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 border border-[var(--border)] bg-[var(--bg)] px-2 py-1"
                  >
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) => {
                        const next = [...dressCodeColors];
                        next[idx] = { ...next[idx], hex: e.target.value };
                        setDressCodeColors(next);
                      }}
                      className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => {
                        const next = [...dressCodeColors];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setDressCodeColors(next);
                      }}
                      className="w-24 bg-transparent text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDressCodeColors((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[var(--muted)] hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Venue & Google Maps */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              4. สถานที่จัดงาน &amp; แผนที่ Google Maps
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ชื่อสถานที่
                </label>
                <input
                  type="text"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="เช่น The Glasshouse Nai Lert Park"
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  ลิงก์ Google Maps (สำหรับกดนำทาง)
                </label>
                <input
                  type="url"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                  className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ที่อยู่สถานที่
              </label>
              <input
                type="text"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                Google Maps Embed URL (ไม่บังคับ — หากเว้นว่างระบบจะสร้างแผนที่จากชื่อสถานที่ให้อัตโนมัติ)
              </label>
              <input
                type="url"
                value={googleMapsEmbedUrl}
                onChange={(e) => setGoogleMapsEmbedUrl(e.target.value)}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* 5. e-Gift, Music & RSVP Controls */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              5. ฟอร์ม RSVP, QR ใส่ซอง (e-Gift) &amp; เพลงประกอบ
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2.5 border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={rsvpEnabled}
                  onChange={(e) => setRsvpEnabled(e.target.checked)}
                />
                <span>เปิดฟอร์มตอบรับ RSVP</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={guestbookEnabled}
                  onChange={(e) => setGuestbookEnabled(e.target.checked)}
                />
                <span>เปิดสมุดอวยพรบนการ์ด</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>เผยแพร่การ์ด (Published)</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                เพลงประกอบการ์ด (วางลิงก์ YouTube / MP3 หรืออัปโหลดไฟล์ MP3)
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={musicUrl}
                  onChange={(e) => setMusicUrl(e.target.value)}
                  placeholder="https://youtu.be/... หรือ https://.../song.mp3"
                  className="flex-1 border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium transition hover:border-[var(--accent)]">
                  {uploadingMusic ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>{uploadingMusic ? "กำลังอัปโหลด..." : "อัปโหลดไฟล์ MP3"}</span>
                  <input
                    type="file"
                    accept="audio/*,.mp3,.m4a,.wav,.ogg"
                    disabled={uploadingMusic}
                    onChange={handleMusicUpload}
                    className="hidden"
                  />
                </label>
                {musicUrl && (
                  <button
                    type="button"
                    onClick={() => setMusicUrl("")}
                    title="ลบเพลงออก"
                    className="inline-flex items-center justify-center border border-[var(--border)] px-3 py-2 text-xs text-red-500 hover:border-red-400"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {extractYouTubeVideoId(musicUrl) ? (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                  <Music className="h-3 w-3" />
                  <span>ตรวจพบลิงก์ YouTube — พร้อมเล่นอัตโนมัติเมื่อแขกกดเปิดการ์ด</span>
                </p>
              ) : (
                musicUrl.trim() && (
                  <audio controls src={musicUrl} className="mt-2.5 h-9 w-full" />
                )
              )}
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={giftEnabled}
                  onChange={(e) => setGiftEnabled(e.target.checked)}
                />
                <span>เปิดส่วน QR Code ใส่ซองออนไลน์ / ร่วมแสดงความยินดี (e-Gift)</span>
              </label>

              {giftEnabled && (
                <div className="mt-4 space-y-4 border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[var(--muted)]">หัวข้อ</label>
                      <input
                        type="text"
                        value={giftTitle}
                        onChange={(e) => setGiftTitle(e.target.value)}
                        className="mt-1 w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--muted)]">ธนาคาร / พร้อมเพย์</label>
                      <input
                        type="text"
                        value={giftBankName}
                        onChange={(e) => setGiftBankName(e.target.value)}
                        placeholder="เช่น ธนาคารกสิกรไทย (KBank)"
                        className="mt-1 w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[var(--muted)]">ชื่อบัญชี</label>
                      <input
                        type="text"
                        value={giftAccountName}
                        onChange={(e) => setGiftAccountName(e.target.value)}
                        className="mt-1 w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--muted)]">เลขที่บัญชี / เบอร์พร้อมเพย์</label>
                      <input
                        type="text"
                        value={giftAccountNumber}
                        onChange={(e) => setGiftAccountNumber(e.target.value)}
                        className="mt-1 w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--muted)]">
                      รูป QR Code (อัปโหลดจากเครื่อง หรือวาง URL)
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs hover:border-[var(--accent)]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>อัปโหลดรูป QR</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQrUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={giftQrImage.startsWith("data:") ? "" : giftQrImage}
                        onChange={(e) => setGiftQrImage(e.target.value)}
                        placeholder="หรือวาง URL รูป QR..."
                        className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                      />
                      {giftQrImage && (
                        <button
                          type="button"
                          onClick={() => setGiftQrImage("")}
                          className="text-xs text-red-500 hover:underline"
                        >
                          ลบรูป QR
                        </button>
                      )}
                    </div>
                    {giftQrImage && (
                      <img
                        src={giftQrImage}
                        alt="QR Preview"
                        className="mt-3 h-32 w-32 border border-[var(--border)] bg-white object-contain p-1"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[var(--text)] px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{mode === "create" ? "สร้างการ์ดเชิญ" : "บันทึกการแก้ไข"}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Photos & Gallery Linking */}
        <div className="space-y-6 lg:col-span-4">
          {/* Cover Image */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              ภาพปกการ์ดเชิญ (Cover Photo)
            </h2>

            {coverThumb ? (
              <div className="relative aspect-[3/4] overflow-hidden border border-[var(--border)] bg-black/10">
                <img
                  src={coverThumb}
                  alt="Cover"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverImage(null)}
                  className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="border border-dashed border-[var(--border)] py-12 text-center text-xs text-[var(--muted)]">
                ยังไม่ได้เลือกภาพปก
              </div>
            )}

            <button
              type="button"
              onClick={() => setPickerMode("cover")}
              className="flex w-full items-center justify-center gap-2 bg-[var(--text)] px-4 py-2.5 text-xs font-medium text-[var(--bg)] hover:opacity-90"
            >
              <Images className="h-3.5 w-3.5" />
              <span>เลือกภาพปกจากแกลเลอรี Drive</span>
            </button>

            <div className="flex gap-1.5">
              <input
                type="url"
                value={coverUrlInput}
                onChange={(e) => setCoverUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (coverUrlInput.trim()) {
                      setCoverImage({ type: "url", url: coverUrlInput.trim() });
                      setCoverUrlInput("");
                    }
                  }
                }}
                placeholder="หรือใส่ URL ภาพปก..."
                className="flex-1 border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (coverUrlInput.trim()) {
                    setCoverImage({ type: "url", url: coverUrlInput.trim() });
                    setCoverUrlInput("");
                  }
                }}
                className="border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)]"
              >
                ใช้
              </button>
            </div>
          </div>

          {/* Card Photo Gallery */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
              ภาพประกอบในการ์ด ({galleryPhotos.length} / 24)
            </h2>

            {galleryPhotos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {galleryPhotos.map((item, idx) => {
                  const thumb = getAdminThumbUrl(slug || "draft", item);
                  return (
                    <div
                      key={`${item.fileId || item.url}-${idx}`}
                      className="relative border border-[var(--border)] bg-[var(--bg)] p-1"
                    >
                      <div className="aspect-square overflow-hidden">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={item.filename || `Photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-0.5 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="mt-1 flex justify-between">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...galleryPhotos];
                            const [el] = copy.splice(idx, 1);
                            copy.splice(idx - 1, 0, el);
                            setGalleryPhotos(copy);
                          }}
                          className="border border-[var(--border)] px-1 py-0.5 disabled:opacity-30"
                        >
                          <ArrowLeft className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === galleryPhotos.length - 1}
                          onClick={() => {
                            const copy = [...galleryPhotos];
                            const [el] = copy.splice(idx, 1);
                            copy.splice(idx + 1, 0, el);
                            setGalleryPhotos(copy);
                          }}
                          className="border border-[var(--border)] px-1 py-0.5 disabled:opacity-30"
                        >
                          <ArrowRight className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setPickerMode("gallery")}
              className="flex w-full items-center justify-center gap-2 border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium hover:border-[var(--accent)]"
            >
              <Images className="h-3.5 w-3.5" />
              <span>เลือกภาพจากแกลเลอรี Drive</span>
            </button>

            <div className="border-t border-[var(--border)] pt-4">
              <label className="block text-xs font-medium text-[var(--muted)]">
                เชื่อมปุ่มไปแกลเลอรีภาพเต็ม (ไม่บังคับ)
              </label>
              <select
                value={linkedGallerySlug}
                onChange={(e) => setLinkedGallerySlug(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              >
                <option value="">— ไม่เชื่อมปุ่มแกลเลอรี —</option>
                {galleries.map((g) => (
                  <option key={g.id} value={g.slug}>
                    {g.title} (/g/{g.slug})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </form>

      {/* Edit Mode: Embedded RSVP & Client Link Management */}
      {mode === "edit" && initialInvitation && (
        <section className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-normal">
                รายชื่อแขกตอบรับ (RSVP) &amp; คำอวยพร ({rsvps.length})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                ยืนยันมาร่วมงานรวม {attendingTotal} ท่าน
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const url = `${window.location.origin}/invite/${
                    initialInvitation.slug
                  }/rsvp?key=${encodeURIComponent(initialInvitation.rsvp_access_key)}`;
                  await navigator.clipboard.writeText(url);
                  setCopiedKey(true);
                  window.setTimeout(() => setCopiedKey(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3.5 py-2 text-xs hover:border-[var(--accent)]"
              >
                {copiedKey ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey ? "คัดลอกลิงก์ลูกค้าแล้ว" : "คัดลอกลิงก์ดู RSVP ให้ลูกค้า"}</span>
              </button>

              <a
                href={`/invite/${encodeURIComponent(initialInvitation.slug)}/rsvp/print?autoprint=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[var(--border)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </a>

              <a
                href={`/api/invitations/${initialInvitation.id}/rsvps/export`}
                className="inline-flex items-center gap-1.5 bg-[var(--text)] px-4 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </a>
            </div>
          </div>

          {rsvps.length === 0 ? (
            <div className="border border-dashed border-[var(--border)] py-10 text-center text-xs text-[var(--muted)]">
              ยังไม่มีแขกส่งข้อมูลตอบรับ
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--bg)] text-[11px] uppercase text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-2.5">ชื่อแขก</th>
                    <th className="px-3 py-2.5">สถานะ</th>
                    <th className="px-3 py-2.5">จำนวน</th>
                    <th className="px-3 py-2.5">เบอร์โทร</th>
                    <th className="px-3 py-2.5">คำอวยพร / หมายเหตุ</th>
                    <th className="px-3 py-2.5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {rsvps.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2.5 font-medium">{r.guest_name}</td>
                      <td className="px-3 py-2.5">
                        {r.attending === "yes"
                          ? "มาร่วมงาน"
                          : r.attending === "maybe"
                          ? "ยังไม่แน่ใจ"
                          : "ไม่สะดวก"}
                      </td>
                      <td className="px-3 py-2.5">{r.attending === "yes" ? `${r.guest_count} ท่าน` : "-"}</td>
                      <td className="px-3 py-2.5 text-[var(--muted)]">{r.phone || "-"}</td>
                      <td className="max-w-xs px-3 py-2.5 text-[var(--muted)]">
                        {r.blessing || r.note || "-"}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRsvp(r.id)}
                          title="ลบรายการนี้"
                          className="text-red-500 hover:underline"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {pickerMode && (
        <InvitationPhotoPickerModal
          mode={pickerMode === "cover" ? "single" : "multi"}
          selectedItems={
            pickerMode === "cover"
              ? coverImage
                ? [coverImage]
                : []
              : galleryPhotos
          }
          onConfirm={(items) => {
            if (pickerMode === "cover") {
              setCoverImage(items[0] || null);
            } else {
              setGalleryPhotos(items);
            }
          }}
          onClose={() => setPickerMode(null)}
        />
      )}
    </div>
  );
}
