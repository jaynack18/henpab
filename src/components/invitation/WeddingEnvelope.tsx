"use client";

import React, { useEffect, useRef, useState } from "react";
import { Heart, MailOpen, Music, RotateCcw } from "lucide-react";

interface WeddingEnvelopeOverlayProps {
  title: string;
  subtitle: string | null;
  dateText: string;
  eventLabel: string;
  coverUrl: string | null;
  logoUrl: string | null;
  studioName: string;
  guestTo?: string | null;
  hasMusic: boolean;
  accentColor: string;
  template: "minimal" | "romantic" | "dark";
  onStartMusic: () => void;
  onOpened: () => void;
}

export function WeddingEnvelopeOverlay({
  title,
  subtitle,
  dateText,
  eventLabel,
  coverUrl,
  logoUrl,
  studioName,
  guestTo,
  hasMusic,
  accentColor,
  template,
  onStartMusic,
  onOpened,
}: WeddingEnvelopeOverlayProps) {
  const [stage, setStage] = useState<"idle" | "opening" | "fading">("idle");

  const handleOpen = () => {
    if (stage !== "idle") return;
    onStartMusic();
    setStage("opening");
    window.setTimeout(() => setStage("fading"), 1050);
    window.setTimeout(() => onOpened(), 1450);
  };

  const isDark = template === "dark";
  const envBg = isDark ? "#1a1917" : template === "romantic" ? "#f6efe7" : "#f4f1ea";
  const envPocketFront = isDark ? "#23211e" : template === "romantic" ? "#ede2d5" : "#eae4d8";
  const envFlapColor = isDark ? "#2a2723" : template === "romantic" ? "#e5d7c6" : "#e3dccd";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-8 transition-opacity duration-500 ${
        stage === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{
        backgroundColor: isDark ? "#0a0a09" : "#181614",
      }}
    >
      {/* Soft blurred backdrop */}
      {coverUrl && (
        <img
          src={coverUrl}
          alt={title}
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-xl"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/70" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center text-white">
        {logoUrl && (
          <img
            src={logoUrl}
            alt={studioName}
            className="mb-4 h-7 w-auto object-contain opacity-85"
          />
        )}

        <p className="text-[11px] uppercase tracking-[0.34em] text-white/75">
          {eventLabel}
        </p>

        {guestTo && (
          <div className="mt-3 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-1.5 text-sm tracking-wide backdrop-blur-md">
            เรียนเชิญ <span className="font-semibold">{guestTo}</span>
          </div>
        )}

        <h1 className="font-invite-script mt-3 text-5xl font-normal leading-[1.18] sm:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p className="font-invite-serif mt-1.5 text-base tracking-wide text-white/80 sm:text-lg">
            {subtitle}
          </p>
        )}

        {/* 3D Interactive Wedding Envelope + Sliding Photo Card */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpen();
            }
          }}
          className="envelope-perspective group relative mt-8 w-full max-w-[330px] cursor-pointer pt-14 sm:max-w-[360px]"
        >
          <div
            className="relative h-[225px] w-full rounded-b-lg shadow-[0_25px_60px_rgba(0,0,0,0.65)] sm:h-[245px]"
            style={{ backgroundColor: envBg }}
          >
            {/* Photo Card sliding upward out of the envelope */}
            <div
              className={`absolute inset-x-4 bottom-3 z-10 overflow-hidden rounded-sm border border-white/60 bg-white shadow-2xl transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                stage !== "idle"
                  ? "-translate-y-24 scale-[1.04] shadow-[0_30px_50px_rgba(0,0,0,0.45)] sm:-translate-y-28"
                  : "-translate-y-2 group-hover:-translate-y-5"
              }`}
              style={{ height: "235px" }}
            >
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#faf6ef] p-4 text-[#181816]">
                  <Heart className="h-6 w-6" style={{ color: accentColor }} />
                  <p className="font-invite-script mt-2 text-3xl">{title}</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-3 text-left text-white">
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                  {dateText}
                </p>
                <p className="font-invite-script text-2xl leading-tight">{title}</p>
              </div>
            </div>

            {/* Envelope Front Pocket (covers lower part of sliding card) */}
            <svg
              viewBox="0 0 360 220"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-b-lg"
            >
              <polygon points="0,0 180,122 0,220" fill={envPocketFront} opacity="0.96" />
              <polygon points="360,0 180,122 360,220" fill={envPocketFront} opacity="0.92" />
              <polygon points="0,220 180,104 360,220" fill={envBg} />
              <polyline
                points="0,220 180,104 360,220"
                fill="none"
                stroke={accentColor}
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
            </svg>

            {/* 3D Top Flap */}
            <div
              className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[132px]"
              style={{
                zIndex: stage !== "idle" ? 5 : 30,
                transform: stage !== "idle" ? "rotateX(-175deg)" : "rotateX(0deg)",
              }}
            >
              <svg viewBox="0 0 360 132" preserveAspectRatio="none" className="h-full w-full drop-shadow-md">
                <polygon points="0,0 360,0 180,126" fill={envFlapColor} />
                <polyline
                  points="0,0 180,126 360,0"
                  fill="none"
                  stroke={accentColor}
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Wax Seal */}
              <div
                className={`animate-float-gentle absolute left-1/2 top-[84px] flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white/40 text-white shadow-xl transition-opacity duration-300 ${
                  stage !== "idle" ? "opacity-0" : "opacity-100"
                }`}
                style={{ backgroundColor: accentColor }}
              >
                <Heart className="h-4 w-4 fill-current" />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpen}
          className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-white/50 bg-white px-8 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-black shadow-2xl transition hover:scale-[1.04]"
        >
          <MailOpen className="h-4 w-4" />
          <span>{stage === "idle" ? "แตะเพื่อเปิดซองเชิญ" : "กำลังเปิดซอง..."}</span>
        </button>

        {hasMusic && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/70">
            <Music className="h-3.5 w-3.5" />
            <span>มีเพลงบรรเลงประกอบการ์ด</span>
          </p>
        )}
      </div>
    </div>
  );
}

interface ScrollEnvelopeHeroProps {
  coverUrl: string;
  title: string;
  dateText: string;
  accentColor: string;
  template: "minimal" | "romantic" | "dark";
  onReplayEnvelope: () => void;
}

export function ScrollEnvelopeHero({
  coverUrl,
  title,
  dateText,
  accentColor,
  template,
  onReplayEnvelope,
}: ScrollEnvelopeHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.15);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress grows from 0 -> 1 as the envelope travels from lower viewport upward
      const raw = (vh * 0.85 - rect.top) / (vh * 0.7);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isRomantic = template === "romantic";
  const isDark = template === "dark";
  const pocketBg = isDark ? "#1a1917" : template === "romantic" ? "#efe4d6" : "#ece6da";
  const pocketSide = isDark ? "#23211e" : template === "romantic" ? "#e5d7c6" : "#e2dacb";

  // Photo glides upward out of the envelope pocket as user scrolls
  const slideY = 18 - progress * 68;
  const cardScale = 0.96 + progress * 0.05;

  return (
    <div ref={containerRef} className="mx-auto mt-14 max-w-md pt-10 sm:max-w-lg sm:pt-14">
      <div className="relative px-4 pt-12 pb-6">
        {/* Back of Envelope */}
        <div
          className="relative mx-auto rounded-b-xl border border-[var(--border)] shadow-2xl"
          style={{ backgroundColor: pocketBg }}
        >
          {/* Sliding Cover Photo Emerging from Envelope */}
          <div
            className="relative z-10 mx-auto w-[86%] transition-transform duration-150 ease-out will-change-transform"
            style={{
              transform: `translate3d(0, ${slideY}px, 0) scale(${cardScale})`,
            }}
          >
            <div
              className={`overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-[0_20px_50px_rgba(0,0,0,0.25)] ${
                isRomantic ? "rounded-t-[999px] p-2.5" : "p-2"
              }`}
            >
              <div
                className={`aspect-[3/4] overflow-hidden ${
                  isRomantic ? "rounded-t-[999px]" : ""
                }`}
              >
                <img
                  src={coverUrl}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Front Envelope Pocket */}
          <div className="relative z-20 -mt-28 h-36 w-full overflow-hidden rounded-b-xl sm:-mt-32 sm:h-40">
            <svg viewBox="0 0 400 160" preserveAspectRatio="none" className="h-full w-full">
              <polygon points="0,0 200,98 0,160" fill={pocketSide} />
              <polygon points="400,0 200,98 400,160" fill={pocketSide} />
              <polygon points="0,160 200,72 400,160" fill={pocketBg} />
              <polyline
                points="0,0 200,98 400,0"
                fill="none"
                stroke={accentColor}
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
            </svg>

            <div className="absolute inset-x-0 bottom-3 flex flex-col items-center text-center">
              <div
                className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full text-white shadow"
                style={{ backgroundColor: accentColor }}
              >
                <Heart className="h-3.5 w-3.5 fill-current" />
              </div>
              <p className="font-invite-serif text-xs font-medium uppercase tracking-[0.24em] text-[var(--muted)]">
                {dateText}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onReplayEnvelope}
          className="mt-5 inline-flex items-center gap-1.5 text-xs text-[var(--muted)] underline underline-offset-4 transition hover:text-[var(--text)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>เปิดดูเอฟเฟกต์ซองแต่งงานอีกครั้ง</span>
        </button>
      </div>
    </div>
  );
}
