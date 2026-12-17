"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  Heart,
  Images,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  PhotoCollageMarquee,
  type JoinedPhotoItem,
} from "@/components/invitation/PhotoCollageMarquee";
import {
  ScheduleIllustration,
  formatScheduleTime,
  resolveScheduleIcon,
} from "@/components/invitation/ScheduleIcons";
import {
  FadeCycleText,
  ScrollReveal,
} from "@/components/invitation/ScrollMotion";
import {
  VintageCornerFrames,
  VintageDivider,
} from "@/components/invitation/VintageOrnament";
import {
  ScrollEnvelopeHero,
  WeddingEnvelopeOverlay,
} from "@/components/invitation/WeddingEnvelope";
import { deriveInvitationPalette } from "@/lib/invitation-theme";
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from "@/lib/music";
import type {
  InvitationPublicView,
  PublicGuestbookEntry,
  RsvpAttendance,
  StudioSettings,
} from "@/lib/types";

interface InvitationCardViewProps {
  invitation: InvitationPublicView;
  initialGuestbook: PublicGuestbookEntry[];
  settings: StudioSettings;
  guestTo?: string | null;
}

const EVENT_LABELS: Record<InvitationPublicView["event_type"], { th: string; en: string }> = {
  wedding: { th: "Wedding Celebration", en: "Wedding Celebration" },
  ordination: { th: "พิธีอุปสมบท", en: "Ordination Ceremony" },
  graduation: { th: "Graduation Celebration", en: "Graduation Celebration" },
  event: { th: "Special Invitation", en: "Special Invitation" },
};

function resolveMediaSrc(
  slug: string,
  media: InvitationPublicView["cover_image"],
  variant: "thumb" | "view"
): string | null {
  if (!media) return null;
  if (media.type === "url") return media.url?.trim() || null;
  if (media.type === "drive" && media.fileId) {
    return `/api/media/invitation/${encodeURIComponent(slug)}/${encodeURIComponent(
      media.fileId
    )}?variant=${variant}`;
  }
  return null;
}

function buildEmbedMapUrl(invitation: InvitationPublicView): string | null {
  if (invitation.google_maps_embed_url?.trim()) {
    return invitation.google_maps_embed_url.trim();
  }
  const query = [invitation.venue_name, invitation.venue_address]
    .filter(Boolean)
    .join(" ")
    .trim();
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

function buildGoogleCalendarUrl(invitation: InvitationPublicView): string {
  const start = new Date(invitation.event_date);
  const end = invitation.event_end_time
    ? new Date(invitation.event_end_time)
    : new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: invitation.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: invitation.greeting_text || invitation.subtitle || "",
    location: [invitation.venue_name, invitation.venue_address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcsFile(invitation: InvitationPublicView) {
  const start = new Date(invitation.event_date);
  const end = invitation.event_end_time
    ? new Date(invitation.event_end_time)
    : new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const esc = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/([,;])/g, "\\$1");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HENPAB STUDIO//E-Invitation//TH",
    "BEGIN:VEVENT",
    `UID:${invitation.id}@henpabstudio`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(invitation.title)}`,
    `DESCRIPTION:${esc(invitation.greeting_text || invitation.subtitle || "")}`,
    `LOCATION:${esc([invitation.venue_name, invitation.venue_address].filter(Boolean).join(", "))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${invitation.slug}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function InvitationCardView({
  invitation,
  initialGuestbook,
  settings,
  guestTo,
}: InvitationCardViewProps) {
  const [cardOpened, setCardOpened] = useState(false);

  // Audio / YouTube playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const musicPlayingRef = useRef(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const youtubeId = useMemo(
    () => extractYouTubeVideoId(invitation.music_url),
    [invitation.music_url]
  );

  // Live countdown
  const [nowMs, setNowMs] = useState<number | null>(null);

  // Gallery Lightbox
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Copy bank account feedback
  const [copiedAcc, setCopiedAcc] = useState(false);

  // RSVP & Guestbook state
  const [guestbook, setGuestbook] = useState<PublicGuestbookEntry[]>(initialGuestbook);
  const [guestName, setGuestName] = useState(guestTo?.trim() || "");
  const [phone, setPhone] = useState("");
  const [attending, setAttending] = useState<RsvpAttendance>("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [note, setNote] = useState("");
  const [blessing, setBlessing] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpResult, setRsvpResult] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const coverViewUrl = resolveMediaSrc(invitation.slug, invitation.cover_image, "view");
  const embedMapUrl = useMemo(() => buildEmbedMapUrl(invitation), [invitation]);

  const joinedPhotos = useMemo<JoinedPhotoItem[]>(() => {
    const items: JoinedPhotoItem[] = [];
    for (let i = 0; i < invitation.gallery_photos.length; i++) {
      const p = invitation.gallery_photos[i];
      const thumb = resolveMediaSrc(invitation.slug, p, "thumb");
      const view = resolveMediaSrc(invitation.slug, p, "view");
      if (thumb && view) {
        items.push({ thumb, view, alt: p.filename || `Photo ${i + 1}` });
      }
    }
    if (items.length === 0 && coverViewUrl) {
      items.push({
        thumb: coverViewUrl,
        view: coverViewUrl,
        alt: invitation.title,
      });
    }
    return items;
  }, [invitation.gallery_photos, invitation.slug, invitation.title, coverViewUrl]);

  useEffect(() => {
    if (lightboxIndex === null || joinedPhotos.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + joinedPhotos.length) % joinedPhotos.length
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % joinedPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, joinedPhotos.length]);

  const eventDateObj = useMemo(() => new Date(invitation.event_date), [invitation.event_date]);
  const formattedThaiDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat("th-TH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(eventDateObj);
    } catch {
      return invitation.event_date;
    }
  }, [eventDateObj, invitation.event_date]);

  const formattedTime = useMemo(() => {
    try {
      const startStr = new Intl.DateTimeFormat("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(eventDateObj);
      if (!invitation.event_end_time) return `เวลา ${startStr} น.`;
      const endStr = new Intl.DateTimeFormat("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(invitation.event_end_time));
      return `เวลา ${startStr} – ${endStr} น.`;
    } catch {
      return "";
    }
  }, [eventDateObj, invitation.event_end_time]);

  const countdown = useMemo(() => {
    if (nowMs === null) return null;
    const diff = eventDateObj.getTime() - nowMs;
    if (diff <= 0) {
      return { passed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return { passed: false, days, hours, minutes, seconds };
  }, [nowMs, eventDateObj]);

  const sendYouTubeCommand = (func: "playVideo" | "pauseVideo") => {
    ytIframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );
  };

  const startMusicOnOpen = () => {
    if (youtubeId) {
      musicPlayingRef.current = true;
      setMusicPlaying(true);
      sendYouTubeCommand("playVideo");
    } else if (invitation.music_url && audioRef.current) {
      audioRef.current
        .play()
        .then(() => {
          musicPlayingRef.current = true;
          setMusicPlaying(true);
        })
        .catch(() => {
          musicPlayingRef.current = false;
          setMusicPlaying(false);
        });
    }
  };

  const toggleMusic = () => {
    if (youtubeId) {
      if (musicPlaying) {
        sendYouTubeCommand("pauseVideo");
        musicPlayingRef.current = false;
        setMusicPlaying(false);
      } else {
        sendYouTubeCommand("playVideo");
        musicPlayingRef.current = true;
        setMusicPlaying(true);
      }
      return;
    }
    if (!audioRef.current) return;
    if (musicPlaying) {
      audioRef.current.pause();
      musicPlayingRef.current = false;
      setMusicPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          musicPlayingRef.current = true;
          setMusicPlaying(true);
        })
        .catch(() => {
          musicPlayingRef.current = false;
          setMusicPlaying(false);
        });
    }
  };

  const handleCopyAccount = async () => {
    if (!invitation.gift_account_number) return;
    await navigator.clipboard.writeText(invitation.gift_account_number);
    setCopiedAcc(true);
    window.setTimeout(() => setCopiedAcc(false), 2000);
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmittingRsvp(true);
    setRsvpResult(null);
    try {
      const res = await fetch(
        `/api/public/invitations/${encodeURIComponent(invitation.slug)}/rsvp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guest_name: guestName.trim(),
            phone: phone.trim() || null,
            attending,
            guest_count: attending === "yes" ? guestCount : 1,
            note: note.trim() || null,
            blessing: blessing.trim() || null,
            _hp: honeypot,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setRsvpResult({ type: "err", text: data.error || "ไม่สามารถบันทึกข้อมูลได้" });
        return;
      }
      if (data.entry) {
        setGuestbook((prev) => [data.entry as PublicGuestbookEntry, ...prev]);
      }
      setNote("");
      setBlessing("");
      setRsvpResult({
        type: "ok",
        text: "บันทึกคำตอบรับและคำอวยพรเรียบร้อยแล้ว ขอบพระคุณมากครับ/ค่ะ",
      });
    } catch {
      setRsvpResult({ type: "err", text: "เกิดข้อผิดพลาดในการส่งข้อมูล" });
    } finally {
      setSubmittingRsvp(false);
    }
  };

  const isRomantic = invitation.template === "romantic";
  const accent = invitation.accent_color || "#8c7a5b";
  const palette = deriveInvitationPalette(accent);
  const studioDisplayName = `${settings.studio_name_th} — ${settings.studio_name_en}`;

  return (
    <div
      style={
        {
          "--bg": palette.bg,
          "--surface": palette.surface,
          "--text": palette.text,
          "--muted": palette.muted,
          "--border": palette.border,
          "--accent": palette.highlight,
          "--invite-accent": palette.highlight,
        } as React.CSSProperties
      }
      className="relative min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)] transition-colors duration-300"
    >
      <div className="vintage-paper-overlay" aria-hidden="true" />
      {youtubeId ? (
        <iframe
          ref={ytIframeRef}
          src={buildYouTubeEmbedUrl(youtubeId)}
          allow="autoplay; encrypted-media"
          title="Background Music"
          onLoad={() => {
            if (musicPlayingRef.current) {
              sendYouTubeCommand("playVideo");
            }
          }}
          className="pointer-events-none fixed -left-[9999px] h-[1px] w-[1px] opacity-0"
        />
      ) : (
        invitation.music_url && (
          <audio ref={audioRef} src={invitation.music_url} loop preload="none" />
        )
      )}

      {/* 3D Wedding Envelope Opening Overlay */}
      {!cardOpened && (
        <WeddingEnvelopeOverlay
          title={invitation.title}
          subtitle={invitation.subtitle}
          dateText={formattedThaiDate}
          eventLabel={EVENT_LABELS[invitation.event_type].en}
          coverUrl={coverViewUrl}
          logoUrl={settings.logo_url}
          studioName={studioDisplayName}
          guestTo={guestTo}
          hasMusic={Boolean(invitation.music_url)}
          accentColor={accent}
          template={invitation.template}
          onStartMusic={startMusicOnOpen}
          onOpened={() => setCardOpened(true)}
        />
      )}

      {/* Floating Top-Right Theme & Music Controls */}
      <div className="fixed right-4 top-4 z-40 flex items-center gap-2 sm:right-6 sm:top-6">
        {invitation.music_url && cardOpened && (
          <button
            type="button"
            onClick={toggleMusic}
            title={musicPlaying ? "ปิดเพลง" : "เปิดเพลง"}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/85 px-3 py-2 text-xs text-[var(--text)] shadow-sm backdrop-blur-md transition hover:border-[var(--invite-accent)]"
          >
            {musicPlaying ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--invite-accent)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--muted)]" />
            )}
          </button>
        )}
      </div>

      {/* Main Editorial Card Column */}
      <main className="relative z-10 mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-8 sm:pt-20">
        {/* Hero Cover Section with Bold Typography + Scroll-Triggered Envelope Photo Reveal */}
        <section className="text-center">
          <ScrollReveal variant="up">
            <VintageDivider color={palette.highlight} className="mb-4" />
            <p
              className="text-base font-medium tracking-normal sm:text-lg"
              style={{ color: palette.highlight }}
            >
              {EVENT_LABELS[invitation.event_type].th}
            </p>

            {guestTo && (
              <p className="mt-4 text-base tracking-normal text-[var(--muted)] sm:text-lg">
                ด้วยความยินดีขอเรียนเชิญ{" "}
                <span className="font-semibold text-[var(--text)]">{guestTo}</span>
              </p>
            )}

            <h1 className="font-invite-script mt-5 text-6xl font-normal leading-[1.42] sm:mt-6 sm:text-8xl md:text-[6.25rem]">
              {invitation.title}
            </h1>

            {invitation.subtitle && (
              <p
                className={`mx-auto mt-4 max-w-2xl font-invite-serif text-lg text-[var(--muted)] sm:text-2xl ${
                  /[\u0E00-\u0E7F]/.test(invitation.subtitle)
                    ? "tracking-normal"
                    : "tracking-wide"
                }`}
              >
                {invitation.subtitle}
              </p>
            )}
          </ScrollReveal>

          {coverViewUrl ? (
            <ScrollEnvelopeHero
              coverUrl={coverViewUrl}
              title={invitation.title}
              dateText={formattedThaiDate}
              accentColor={accent}
              template={invitation.template}
              onReplayEnvelope={() => setCardOpened(false)}
            />
          ) : (
            <div className="mx-auto mt-8 max-w-md border border-[var(--border)] bg-[var(--surface)] p-12">
              <p className="font-invite-script text-5xl">{invitation.title}</p>
            </div>
          )}

          {/* Date, Time & Save the Date */}
          <ScrollReveal variant="up" delay={120}>
            <div className="mt-10 space-y-2.5">
              <p className="font-invite-serif text-3xl font-normal leading-[1.55] tracking-normal sm:text-5xl">
                {formattedThaiDate}
              </p>
              {formattedTime && (
                <p className="text-base tracking-normal text-[var(--muted)] sm:text-lg">
                  {formattedTime}
                </p>
              )}
            </div>
          </ScrollReveal>

          {/* Live Countdown */}
          {countdown && !countdown.passed && (
            <ScrollReveal variant="zoom" delay={180}>
              <div className="mx-auto mt-9 grid max-w-lg grid-cols-4 gap-2.5 sm:gap-4">
                {[
                  { val: countdown.days, label: "วัน / Days" },
                  { val: countdown.hours, label: "ชม. / Hrs" },
                  { val: countdown.minutes, label: "นาที / Min" },
                  { val: countdown.seconds, label: "วินาที / Sec" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="border border-[var(--border)] bg-[var(--surface)] px-1.5 py-4 shadow-sm"
                  >
                    <p className="font-invite-serif text-3xl font-normal sm:text-5xl">
                      {String(item.val).padStart(2, "0")}
                    </p>
                    <p className="mt-1.5 text-xs leading-snug tracking-normal text-[var(--muted)] sm:text-sm">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {/* Add to Calendar Buttons */}
          <ScrollReveal variant="up" delay={240}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={buildGoogleCalendarUrl(invitation)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium transition hover:border-[var(--invite-accent)] sm:text-base"
              >
                <CalendarPlus className="h-4 w-4" style={{ color: palette.highlight }} />
                <span>เพิ่มลง Google Calendar</span>
              </a>
              <button
                type="button"
                onClick={() => downloadIcsFile(invitation)}
                className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm text-[var(--muted)] transition hover:border-[var(--invite-accent)] hover:text-[var(--text)] sm:text-base"
              >
                <span>บันทึกไฟล์ปฏิทิน (.ics)</span>
              </button>
            </div>
            <VintageDivider color={palette.highlight} className="mt-8" />
          </ScrollReveal>
        </section>

        {/* Fade Typography Editorial Divider #1 */}
        <ScrollReveal
          variant="fade"
          className="my-14 border-y border-[var(--border)] py-8 text-center sm:py-10"
        >
          <FadeCycleText
            phrases={[
              `A Day to Remember — ${invitation.title}`,
              `A Love to Celebrate — ${formattedThaiDate}`,
            ]}
            intervalMs={4200}
            className="font-invite-mono text-base font-light uppercase tracking-[0.16em] text-[var(--text)] sm:text-xl md:text-2xl"
          />
        </ScrollReveal>

        {/* Hosts & Greeting */}
        {(invitation.hosts_text || invitation.greeting_text) && (
          <ScrollReveal variant="up">
            <section
              className={`vintage-card border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-14 ${
                isRomantic ? "rounded-3xl" : ""
              }`}
            >
              <VintageCornerFrames color={palette.highlight} />
              <Sparkles className="mx-auto h-5 w-5" style={{ color: palette.highlight }} />
              {invitation.hosts_text && (
                <p className="font-invite-serif mt-5 whitespace-pre-line text-xl font-normal leading-relaxed sm:text-3xl">
                  {invitation.hosts_text}
                </p>
              )}
              {invitation.hosts_text && invitation.greeting_text && (
                <VintageDivider color={palette.highlight} className="my-5" />
              )}
              {invitation.greeting_text && (
                <p className="font-invite-mono mx-auto mt-5 max-w-2xl whitespace-pre-line text-base font-light leading-loose text-[var(--muted)] sm:text-lg">
                  {invitation.greeting_text}
                </p>
              )}
            </section>
          </ScrollReveal>
        )}

        {/* Schedule Timeline — Centered Fine-Line Vintage Illustrated Editorial */}
        {invitation.schedule_items.length > 0 && (
          <section className="mt-16 py-6 text-center">
            <ScrollReveal variant="up">
              <div>
                <p
                  className="font-invite-serif text-sm uppercase tracking-[0.3em] sm:text-base"
                  style={{ color: palette.highlight }}
                >
                  {invitation.event_type === "wedding" ? "Wedding Schedule" : "Schedule"}
                </p>
                <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:mt-6 sm:text-5xl md:text-6xl">
                  กำหนดการ
                </h2>
                <p className="mt-2 text-lg font-normal leading-[1.55] tracking-normal text-[var(--text)] opacity-85 sm:text-2xl">
                  {formattedThaiDate}
                </p>
              </div>
            </ScrollReveal>

            <div className="mx-auto mt-10 max-w-md space-y-11 sm:mt-12 sm:space-y-14">
              {invitation.schedule_items.map((item, idx) => (
                <ScrollReveal key={idx} variant="fade" delay={idx * 90}>
                  <div className="flex flex-col items-center px-4 text-center">
                    <div className="text-[var(--text)] opacity-85">
                      <ScheduleIllustration
                        icon={resolveScheduleIcon(item)}
                        className="h-16 w-16 sm:h-[76px] sm:w-[76px]"
                      />
                    </div>
                    <p className="mt-3.5 text-lg font-normal tracking-normal text-[var(--text)] sm:text-xl">
                      {formatScheduleTime(item.time)}
                    </p>
                    <p className="font-invite-thai mt-1 text-xl font-normal leading-snug tracking-normal text-[var(--text)] sm:text-2xl">
                      {item.title}
                    </p>
                    {item.detail && (
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                        {item.detail}
                      </p>
                    )}
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Dress Code */}
        {(invitation.dress_code_colors.length > 0 || invitation.dress_code_note) && (
          <ScrollReveal variant="zoom">
            <section className="vintage-card mt-16 border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12">
              <VintageCornerFrames color={palette.highlight} />
              <p
                className="font-invite-serif text-sm uppercase tracking-[0.3em] sm:text-base"
                style={{ color: palette.highlight }}
              >
                Dress Code
              </p>
              <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:mt-6 sm:text-5xl">
                ธีมสีการแต่งกาย
              </h2>
              {invitation.dress_code_note && (
                <p className="mt-3 text-base text-[var(--muted)] sm:text-lg">
                  {invitation.dress_code_note}
                </p>
              )}
              {invitation.dress_code_colors.length > 0 && (
                <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
                  {invitation.dress_code_colors.map((c, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-2">
                      <span
                        className="h-12 w-12 rounded-full border border-[var(--border)] shadow-md sm:h-14 sm:w-14"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-sm font-medium text-[var(--muted)] sm:text-base">{c.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </ScrollReveal>
        )}

        {/* Venue & Google Maps */}
        {(invitation.venue_name || invitation.venue_address || invitation.google_maps_url) && (
          <section className="mt-16">
            <ScrollReveal variant="up">
              <div className="text-center">
                <p
                  className="font-invite-serif text-sm uppercase tracking-[0.3em] sm:text-base"
                  style={{ color: palette.highlight }}
                >
                  Location
                </p>
                <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:mt-6 sm:text-5xl md:text-6xl">
                  สถานที่จัดงาน
                </h2>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="up" delay={100}>
              <div className="vintage-card mt-7 border border-[var(--border)] bg-[var(--surface)] p-6 text-center sm:p-10">
                <VintageCornerFrames color={palette.highlight} />
                {invitation.venue_name && (
                  <p className="font-invite-serif text-2xl font-normal leading-[1.5] sm:text-3xl">
                    {invitation.venue_name}
                  </p>
                )}
                {invitation.venue_address && (
                  <p className="mt-2 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                    {invitation.venue_address}
                  </p>
                )}

                {embedMapUrl && (
                  <div className="mt-6 aspect-[16/10] w-full overflow-hidden border border-[var(--border)]">
                    <iframe
                      src={embedMapUrl}
                      title={invitation.venue_name || "Venue Map"}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0"
                    />
                  </div>
                )}

                {(invitation.google_maps_url || invitation.venue_name) && (
                  <a
                    href={
                      invitation.google_maps_url ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [invitation.venue_name, invitation.venue_address]
                          .filter(Boolean)
                          .join(" ")
                      )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 bg-[var(--text)] px-7 py-3.5 text-sm font-medium tracking-normal text-[var(--bg)] transition hover:opacity-90 sm:text-base"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>เปิดแผนที่ Google Maps</span>
                  </a>
                )}
              </div>
            </ScrollReveal>
          </section>
        )}

        {/* Joined Photo Collage Strip + Kinetic Moving Typography */}
        {(joinedPhotos.length > 0 || invitation.linked_gallery_slug) && (
          <section className="mt-16">
            <ScrollReveal variant="up">
              <div className="text-center">
                <p
                  className="font-invite-serif text-sm uppercase tracking-[0.3em] sm:text-base"
                  style={{ color: palette.highlight }}
                >
                  Moments
                </p>
                <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:mt-6 sm:text-5xl md:text-6xl">
                  ภาพความทรงจำ
                </h2>
              </div>
            </ScrollReveal>

            {joinedPhotos.length > 0 && (
              <PhotoCollageMarquee
                photos={joinedPhotos}
                title={invitation.title}
                subtitle={invitation.subtitle}
                dateText={formattedThaiDate}
                accentColor={accent}
                highlightColor={palette.highlight}
                onPhotoClick={(idx) => setLightboxIndex(idx)}
              />
            )}

            {invitation.linked_gallery_slug && (
              <div className="mt-4 text-center">
                <Link
                  href={`/g/${encodeURIComponent(invitation.linked_gallery_slug)}`}
                  className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-medium tracking-normal transition hover:border-[var(--invite-accent)] sm:text-base"
                >
                  <Images className="h-4 w-4" style={{ color: palette.highlight }} />
                  <span>เปิดชมแกลเลอรีภาพทั้งหมด</span>
                </Link>
              </div>
            )}
          </section>
        )}

        {/* e-Gift / QR Code Section */}
        {invitation.gift_enabled && (
          <ScrollReveal variant="up">
            <section className="vintage-card mt-16 border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12">
              <VintageCornerFrames color={palette.highlight} />
              <Gift className="mx-auto h-6 w-6" style={{ color: palette.highlight }} />
              <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:text-5xl">
                {invitation.gift_title || "ร่วมแสดงความยินดีออนไลน์"}
              </h2>

              {invitation.gift_qr_image && (
                <div className="mx-auto mt-6 w-56 overflow-hidden border border-[var(--border)] bg-white p-3 shadow-sm">
                  <img
                    src={invitation.gift_qr_image}
                    alt="QR Code"
                    className="h-auto w-full object-contain"
                  />
                </div>
              )}

              {(invitation.gift_bank_name ||
                invitation.gift_account_name ||
                invitation.gift_account_number) && (
                <div className="mx-auto mt-6 max-w-md space-y-2 border border-[var(--border)] bg-[var(--bg)] p-5 text-base">
                  {invitation.gift_bank_name && (
                    <p className="font-medium text-[var(--text)]">
                      {invitation.gift_bank_name}
                    </p>
                  )}
                  {invitation.gift_account_name && (
                    <p className="text-[var(--muted)]">{invitation.gift_account_name}</p>
                  )}
                  {invitation.gift_account_number && (
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <span className="font-invite-mono text-base font-medium tracking-wider sm:text-lg">
                        {invitation.gift_account_number}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm transition hover:border-[var(--invite-accent)]"
                      >
                        {copiedAcc ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>คัดลอกแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>คัดลอก</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </ScrollReveal>
        )}

        {/* Fade Typography Editorial Divider #2 */}
        <ScrollReveal
          variant="fade"
          className="my-14 border-y border-[var(--border)] py-7 text-center sm:py-9"
        >
          <FadeCycleText
            phrases={[
              "We Warmly Invite You",
              "Join Us & Celebrate Our Love",
              formattedThaiDate,
            ]}
            intervalMs={4400}
            className="font-invite-banner text-xl font-light uppercase tracking-[0.36em] text-[var(--muted)] sm:text-3xl sm:tracking-[0.48em] md:text-4xl"
          />
        </ScrollReveal>

        {/* RSVP & Guestbook Form */}
        {(invitation.rsvp_enabled || invitation.guestbook_enabled) && (
          <ScrollReveal variant="up">
            <section className="vintage-card border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-12">
              <VintageCornerFrames color={palette.highlight} />
              <div className="text-center">
                <p
                  className="font-invite-serif text-sm uppercase tracking-[0.3em] sm:text-base"
                  style={{ color: palette.highlight }}
                >
                  RSVP &amp; Wishes
                </p>
                <h2 className="font-invite-thai mt-5 text-4xl font-light leading-[1.55] sm:mt-6 sm:text-5xl">
                  {invitation.rsvp_enabled
                    ? "ตอบรับการร่วมงาน & เขียนคำอวยพร"
                    : "สมุดอวยพรออนไลน์"}
                </h2>
              </div>

            <form onSubmit={handleSubmitRsvp} className="mt-7 space-y-4">
              {/* Honeypot field for bot filtering */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                    ชื่อ-นามสกุล / ชื่อเล่น *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="เช่น คุณสมชาย ใจดี"
                    style={{ backgroundColor: palette.inputBg }}
                    className="mt-1.5 w-full border border-[var(--border)] px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                    เบอร์ติดต่อ (ไม่บังคับ)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08x-xxx-xxxx"
                    style={{ backgroundColor: palette.inputBg }}
                    className="mt-1.5 w-full border border-[var(--border)] px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
              </div>

              {invitation.rsvp_enabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                      การเข้าร่วมงาน
                    </label>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {[
                        { val: "yes" as const, label: "ยินดีมาร่วมงาน" },
                        { val: "maybe" as const, label: "ยังไม่แน่ใจ" },
                        { val: "no" as const, label: "ไม่สะดวกมาร่วมงาน" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setAttending(opt.val)}
                          className={`border px-3.5 py-2.5 text-sm font-medium transition sm:text-base ${
                            attending === opt.val
                              ? "border-[var(--invite-accent)] bg-[var(--invite-accent)]/10 text-[var(--text)]"
                              : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--invite-accent)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {attending === "yes" && (
                      <div>
                        <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                          จำนวนผู้ร่วมงาน (ท่าน)
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          style={{ backgroundColor: palette.inputBg }}
                    className="mt-1.5 w-full border border-[var(--border)] px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--invite-accent)]"
                        >
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <option
                              key={n}
                              value={n}
                              style={{
                                backgroundColor: palette.optionBg,
                                color: palette.optionText,
                              }}
                            >
                              {n} ท่าน
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className={attending === "yes" ? "" : "sm:col-span-2"}>
                      <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                        หมายเหตุเพิ่มเติม (เช่น แพ้อาหาร / ที่นั่ง)
                      </label>
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="ไม่บังคับ"
                        style={{ backgroundColor: palette.inputBg }}
                    className="mt-1.5 w-full border border-[var(--border)] px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--invite-accent)]"
                      />
                    </div>
                  </div>
                </>
              )}

              {invitation.guestbook_enabled && (
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] sm:text-base">
                    เขียนคำอวยพร / ข้อความถึงเจ้าภาพ
                  </label>
                  <textarea
                    rows={3}
                    value={blessing}
                    onChange={(e) => setBlessing(e.target.value)}
                    placeholder="ร่วมเขียนคำอวยพร..."
                    style={{ backgroundColor: palette.inputBg }}
                    className="mt-1.5 w-full border border-[var(--border)] px-3.5 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
              )}

              {rsvpResult && (
                <div
                  className={`flex items-center gap-2 border px-4 py-3 text-sm ${
                    rsvpResult.type === "ok"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-red-500/40 bg-red-500/10 text-red-500"
                  }`}
                >
                  {rsvpResult.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  <span>{rsvpResult.text}</span>
                </div>
              )}

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  disabled={submittingRsvp || !guestName.trim()}
                  className="inline-flex items-center gap-2 bg-[var(--text)] px-8 py-3 text-sm font-medium tracking-normal text-[var(--bg)] transition hover:opacity-90 disabled:opacity-45 sm:text-base"
                >
                  {submittingRsvp ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>ส่งข้อมูล</span>
                </button>
              </div>
            </form>

            {/* Live Guestbook Wall */}
            {invitation.guestbook_enabled && guestbook.length > 0 && (
              <div className="mt-10 border-t border-[var(--border)] pt-8">
                <h3 className="flex items-center justify-center gap-2 text-sm font-medium tracking-normal text-[var(--muted)] sm:text-base">
                  <Heart className="h-3.5 w-3.5" style={{ color: palette.highlight }} />
                  <span>คำอวยพรจากแขก ({guestbook.length})</span>
                </h3>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {guestbook.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <p className="text-sm font-medium sm:text-base">{item.guest_name}</p>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                        {item.blessing}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </section>
          </ScrollReveal>
        )}

        {/* Studio Credit Footer */}
        <footer className="mt-16 border-t border-[var(--border)] pt-8 text-center text-sm text-[var(--muted)]">
          <Link href="/" className="inline-block transition hover:opacity-80">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.studio_name_en}
                className="mx-auto h-7 w-auto object-contain"
              />
            ) : (
              <span className="font-invite-serif text-lg italic text-[var(--text)]">
                {settings.studio_name_th} — {settings.studio_name_en}
              </span>
            )}
          </Link>
        </footer>
      </main>

      {/* Lightbox for Invitation Gallery Photos */}
      {lightboxIndex !== null && joinedPhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="fixed right-5 top-5 rounded-full border border-white/20 bg-black/50 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {joinedPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + joinedPhotos.length) % joinedPhotos.length
                  )
                }
                className="fixed left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % joinedPhotos.length)
                }
                className="fixed right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            src={joinedPhotos[lightboxIndex]?.view || ""}
            alt={joinedPhotos[lightboxIndex]?.alt || "Photo"}
            className="max-h-[86vh] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
