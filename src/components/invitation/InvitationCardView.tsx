"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Gift,
  Heart,
  Images,
  Loader2,
  MailOpen,
  MapPin,
  Music,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from "@/lib/music";
import type {
  InvitationPublicView,
  PublicGuestbookEntry,
  RsvpAttendance,
  StudioSettings,
  ThemeMode,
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
  const defaultTheme: ThemeMode = invitation.template === "dark" ? "dark" : "light";
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme);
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

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + invitation.gallery_photos.length) %
              invitation.gallery_photos.length
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % invitation.gallery_photos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, invitation.gallery_photos.length]);

  const coverViewUrl = resolveMediaSrc(invitation.slug, invitation.cover_image, "view");
  const embedMapUrl = useMemo(() => buildEmbedMapUrl(invitation), [invitation]);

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

  const handleOpenCard = () => {
    setCardOpened(true);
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

  return (
    <div
      data-theme={theme}
      style={{ ["--invite-accent" as string]: accent }}
      className="relative min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300"
    >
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

      {/* Opening Envelope / Cover Gate */}
      {!cardOpened && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black text-white">
          {coverViewUrl && (
            <img
              src={coverViewUrl}
              alt={invitation.title}
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-55 blur-[2px]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />

          <div className="relative z-10 mx-auto max-w-lg px-6 text-center">
            {settings.logo_url && (
              <img
                src={settings.logo_url}
                alt={settings.studio_name_en}
                className="mx-auto mb-6 h-7 w-auto object-contain opacity-85"
              />
            )}

            <p className="text-[11px] uppercase tracking-[0.32em] text-white/75">
              {EVENT_LABELS[invitation.event_type].en}
            </p>

            {guestTo && (
              <div className="mt-5 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-1.5 text-xs tracking-wider backdrop-blur-md">
                เรียนเชิญ <span className="font-medium">{guestTo}</span>
              </div>
            )}

            <h1 className="font-editorial mt-5 text-4xl font-light leading-tight tracking-tight sm:text-6xl">
              {invitation.title}
            </h1>
            {invitation.subtitle && (
              <p className="mt-3 text-sm tracking-wide text-white/80">
                {invitation.subtitle}
              </p>
            )}
            <p className="mt-4 text-xs uppercase tracking-[0.22em] text-white/75">
              {formattedThaiDate}
            </p>

            <button
              type="button"
              onClick={handleOpenCard}
              className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-white/50 bg-white px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-black shadow-2xl transition hover:scale-[1.03]"
            >
              <MailOpen className="h-4 w-4" />
              <span>เปิดการ์ดเชิญ</span>
            </button>

            {invitation.music_url && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-white/65">
                <Music className="h-3 w-3" />
                <span>มีเสียงเพลงประกอบการ์ด</span>
              </p>
            )}
          </div>
        </div>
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
        <ThemeToggle
          value={theme}
          onToggle={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
        />
      </div>

      {/* Main Mobile-First Editorial Card Column */}
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-8 sm:pt-16">
        {/* Hero Cover Section */}
        <section className="text-center">
          <p
            className="text-[11px] font-medium uppercase tracking-[0.3em]"
            style={{ color: accent }}
          >
            {EVENT_LABELS[invitation.event_type].th}
          </p>

          {guestTo && (
            <p className="mt-3 text-xs tracking-wider text-[var(--muted)]">
              ด้วยความยินดีขอเรียนเชิญ <span className="font-medium text-[var(--text)]">{guestTo}</span>
            </p>
          )}

          <h1 className="font-editorial mt-3 text-4xl font-light leading-[1.1] tracking-tight sm:text-6xl">
            {invitation.title}
          </h1>

          {invitation.subtitle && (
            <p className="mt-3 text-sm tracking-wide text-[var(--muted)] sm:text-base">
              {invitation.subtitle}
            </p>
          )}

          {coverViewUrl && (
            <div
              className={`mx-auto mt-8 max-w-md overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-xl ${
                isRomantic ? "rounded-t-[999px] p-2.5 pb-2.5" : ""
              }`}
            >
              <div
                className={`aspect-[3/4] overflow-hidden ${
                  isRomantic ? "rounded-t-[999px]" : ""
                }`}
              >
                <img
                  src={coverViewUrl}
                  alt={invitation.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Date, Time & Save the Date */}
          <div className="mt-8 space-y-2">
            <p className="font-editorial text-2xl font-normal sm:text-3xl">
              {formattedThaiDate}
            </p>
            {formattedTime && (
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                {formattedTime}
              </p>
            )}
          </div>

          {/* Live Countdown */}
          {countdown && !countdown.passed && (
            <div className="mx-auto mt-7 grid max-w-md grid-cols-4 gap-2 sm:gap-3">
              {[
                { val: countdown.days, label: "วัน / Days" },
                { val: countdown.hours, label: "ชม. / Hrs" },
                { val: countdown.minutes, label: "นาที / Min" },
                { val: countdown.seconds, label: "วินาที / Sec" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[var(--border)] bg-[var(--surface)] py-3"
                >
                  <p className="font-editorial text-2xl font-normal sm:text-3xl">
                    {String(item.val).padStart(2, "0")}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Add to Calendar Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={buildGoogleCalendarUrl(invitation)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs transition hover:border-[var(--invite-accent)]"
            >
              <CalendarPlus className="h-3.5 w-3.5" style={{ color: accent }} />
              <span>เพิ่มลง Google Calendar</span>
            </a>
            <button
              type="button"
              onClick={() => downloadIcsFile(invitation)}
              className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs text-[var(--muted)] transition hover:border-[var(--invite-accent)] hover:text-[var(--text)]"
            >
              <span>บันทึกไฟล์ปฏิทิน (.ics)</span>
            </button>
          </div>
        </section>

        {/* Hosts & Greeting */}
        {(invitation.hosts_text || invitation.greeting_text) && (
          <section className="mt-14 border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-10">
            <Sparkles className="mx-auto h-4 w-4" style={{ color: accent }} />
            {invitation.hosts_text && (
              <p className="mt-4 whitespace-pre-line text-sm font-medium leading-relaxed sm:text-base">
                {invitation.hosts_text}
              </p>
            )}
            {invitation.greeting_text && (
              <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm leading-relaxed text-[var(--muted)]">
                {invitation.greeting_text}
              </p>
            )}
          </section>
        )}

        {/* Schedule Timeline */}
        {invitation.schedule_items.length > 0 && (
          <section className="mt-14">
            <div className="text-center">
              <p
                className="text-[11px] uppercase tracking-[0.26em]"
                style={{ color: accent }}
              >
                Schedule
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-light">กำหนดการ</h2>
            </div>

            <div className="mt-7 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
              {invitation.schedule_items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:gap-8"
                >
                  <div className="flex shrink-0 items-center gap-2 sm:w-32">
                    <Clock className="h-3.5 w-3.5" style={{ color: accent }} />
                    <span className="font-editorial text-xl font-normal">{item.time}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    {item.detail && (
                      <p className="mt-0.5 text-xs text-[var(--muted)]">{item.detail}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Dress Code */}
        {(invitation.dress_code_colors.length > 0 || invitation.dress_code_note) && (
          <section className="mt-14 border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p
              className="text-[11px] uppercase tracking-[0.26em]"
              style={{ color: accent }}
            >
              Dress Code
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-light">ธีมสีการแต่งกาย</h2>
            {invitation.dress_code_note && (
              <p className="mt-2 text-xs text-[var(--muted)]">
                {invitation.dress_code_note}
              </p>
            )}
            {invitation.dress_code_colors.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
                {invitation.dress_code_colors.map((c, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <span
                      className="h-10 w-10 rounded-full border border-[var(--border)] shadow-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-[11px] text-[var(--muted)]">{c.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Venue & Google Maps */}
        {(invitation.venue_name || invitation.venue_address || invitation.google_maps_url) && (
          <section className="mt-14">
            <div className="text-center">
              <p
                className="text-[11px] uppercase tracking-[0.26em]"
                style={{ color: accent }}
              >
                Location
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-light">สถานที่จัดงาน</h2>
            </div>

            <div className="mt-6 border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
              {invitation.venue_name && (
                <p className="text-base font-medium">{invitation.venue_name}</p>
              )}
              {invitation.venue_address && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {invitation.venue_address}
                </p>
              )}

              {embedMapUrl && (
                <div className="mt-5 aspect-[16/10] w-full overflow-hidden border border-[var(--border)]">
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
                  className="mt-5 inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>เปิดแผนที่ Google Maps</span>
                </a>
              )}
            </div>
          </section>
        )}

        {/* Gallery Photos & Link to Full Drive Gallery */}
        {(invitation.gallery_photos.length > 0 || invitation.linked_gallery_slug) && (
          <section className="mt-14">
            <div className="text-center">
              <p
                className="text-[11px] uppercase tracking-[0.26em]"
                style={{ color: accent }}
              >
                Moments
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-light">ภาพความทรงจำ</h2>
            </div>

            {invitation.gallery_photos.length > 0 && (
              <div className="mt-6 columns-2 gap-3 sm:columns-3">
                {invitation.gallery_photos.map((photo, idx) => {
                  const thumb = resolveMediaSrc(invitation.slug, photo, "thumb");
                  if (!thumb) return null;
                  return (
                    <button
                      key={`${photo.fileId || photo.url}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group mb-3 block w-full break-inside-avoid overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                    >
                      <img
                        src={thumb}
                        alt={photo.filename || `Photo ${idx + 1}`}
                        loading="lazy"
                        className="h-auto w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {invitation.linked_gallery_slug && (
              <div className="mt-6 text-center">
                <Link
                  href={`/g/${encodeURIComponent(invitation.linked_gallery_slug)}`}
                  className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] transition hover:border-[var(--invite-accent)]"
                >
                  <Images className="h-4 w-4" style={{ color: accent }} />
                  <span>เปิดชมแกลเลอรีภาพทั้งหมด</span>
                </Link>
              </div>
            )}
          </section>
        )}

        {/* e-Gift / QR Code Section */}
        {invitation.gift_enabled && (
          <section className="mt-14 border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <Gift className="mx-auto h-5 w-5" style={{ color: accent }} />
            <h2 className="font-editorial mt-2 text-3xl font-light">
              {invitation.gift_title || "ร่วมแสดงความยินดีออนไลน์"}
            </h2>

            {invitation.gift_qr_image && (
              <div className="mx-auto mt-5 w-52 overflow-hidden border border-[var(--border)] bg-white p-2.5 shadow-sm">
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
              <div className="mx-auto mt-5 max-w-sm space-y-1.5 border border-[var(--border)] bg-[var(--bg)] p-4 text-xs">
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
                    <span className="font-mono text-sm font-medium tracking-wider">
                      {invitation.gift_account_number}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] transition hover:border-[var(--invite-accent)]"
                    >
                      {copiedAcc ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>คัดลอก</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* RSVP & Guestbook Form */}
        {(invitation.rsvp_enabled || invitation.guestbook_enabled) && (
          <section className="mt-14 border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
            <div className="text-center">
              <p
                className="text-[11px] uppercase tracking-[0.26em]"
                style={{ color: accent }}
              >
                RSVP &amp; Wishes
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-light">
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
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    ชื่อ-นามสกุล / ชื่อเล่น *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="เช่น คุณสมชาย ใจดี"
                    className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    เบอร์ติดต่อ (ไม่บังคับ)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08x-xxx-xxxx"
                    className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
              </div>

              {invitation.rsvp_enabled && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[var(--muted)]">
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
                          className={`border px-3.5 py-2.5 text-xs font-medium transition ${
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
                        <label className="block text-xs font-medium text-[var(--muted)]">
                          จำนวนผู้ร่วมงาน (ท่าน)
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--invite-accent)]"
                        >
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n} ท่าน
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className={attending === "yes" ? "" : "sm:col-span-2"}>
                      <label className="block text-xs font-medium text-[var(--muted)]">
                        หมายเหตุเพิ่มเติม (เช่น แพ้อาหาร / ที่นั่ง)
                      </label>
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="ไม่บังคับ"
                        className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--invite-accent)]"
                      />
                    </div>
                  </div>
                </>
              )}

              {invitation.guestbook_enabled && (
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    เขียนคำอวยพร / ข้อความถึงเจ้าภาพ
                  </label>
                  <textarea
                    rows={3}
                    value={blessing}
                    onChange={(e) => setBlessing(e.target.value)}
                    placeholder="ร่วมเขียนคำอวยพร..."
                    className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--invite-accent)]"
                  />
                </div>
              )}

              {rsvpResult && (
                <div
                  className={`flex items-center gap-2 border px-4 py-3 text-xs ${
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
                  className="inline-flex items-center gap-2 bg-[var(--text)] px-8 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-45"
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
                <h3 className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
                  <Heart className="h-3.5 w-3.5" style={{ color: accent }} />
                  <span>คำอวยพรจากแขก ({guestbook.length})</span>
                </h3>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {guestbook.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <p className="text-xs font-medium">{item.guest_name}</p>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[var(--muted)]">
                        {item.blessing}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Studio Credit Footer */}
        <footer className="mt-16 border-t border-[var(--border)] pt-8 text-center text-xs text-[var(--muted)]">
          <Link href="/" className="inline-block transition hover:opacity-80">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.studio_name_en}
                className="mx-auto h-7 w-auto object-contain"
              />
            ) : (
              <span className="font-editorial text-lg text-[var(--text)]">
                {settings.studio_name_th} — {settings.studio_name_en}
              </span>
            )}
          </Link>
        </footer>
      </main>

      {/* Lightbox for Invitation Gallery Photos */}
      {lightboxIndex !== null && invitation.gallery_photos[lightboxIndex] && (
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

          {invitation.gallery_photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + invitation.gallery_photos.length) %
                      invitation.gallery_photos.length
                  )
                }
                className="fixed left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % invitation.gallery_photos.length)
                }
                className="fixed right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            src={
              resolveMediaSrc(
                invitation.slug,
                invitation.gallery_photos[lightboxIndex],
                "view"
              ) || ""
            }
            alt={invitation.gallery_photos[lightboxIndex]?.filename || "Photo"}
            className="max-h-[86vh] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
