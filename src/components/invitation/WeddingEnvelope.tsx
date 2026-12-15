"use client";

import React, { useEffect, useRef, useState } from "react";
import { MailOpen, Music, RotateCcw } from "lucide-react";
import {
  VintageWaxSeal,
  extractCoupleMonogram,
} from "@/components/invitation/VintageOrnament";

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
  onStartMusic,
  onOpened,
}: WeddingEnvelopeOverlayProps) {
  const [stage, setStage] = useState<"idle" | "opening" | "fading">("idle");

  const handleOpen = () => {
    if (stage !== "idle") return;
    onStartMusic();
    setStage("opening");
    window.setTimeout(() => setStage("fading"), 1150);
    window.setTimeout(() => onOpened(), 1550);
  };

  // Vintage antique parchment stationery tones
  const envBack = "#d5c2a5";
  const envLeft = "#e7dac4";
  const envRight = "#dfd0b6";
  const envBottom = "#efe4d0";
  const envFlap = "#e5d7be";
  const trimStroke = "#9b7e57";
  const sealColor = "#a31d1d";
  const monogram = extractCoupleMonogram(title);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-8 transition-opacity duration-500 ${
        stage === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ backgroundColor: "#1b140e" }}
    >
      {/* Warm vintage sepia blurred backdrop */}
      {coverUrl && (
        <img
          src={coverUrl}
          alt={title}
          className="vintage-photo-tone pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,32,20,0.45)_0%,rgba(16,11,7,0.92)_100%)]" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center text-[#f7efe0]">
        {logoUrl && (
          <img
            src={logoUrl}
            alt={studioName}
            className="mb-3 h-7 w-auto object-contain opacity-85"
          />
        )}

        <p className="font-invite-serif text-sm uppercase tracking-[0.3em] text-[#e6d5b8]/85 sm:text-base">
          {eventLabel}
        </p>

        {guestTo && (
          <div className="mt-3 inline-block rounded-full border border-[#e6d5b8]/35 bg-[#f7efe0]/10 px-5 py-1.5 text-base tracking-normal backdrop-blur-md">
            เรียนเชิญ <span className="font-semibold">{guestTo}</span>
          </div>
        )}

        <h1 className="font-invite-script mt-5 text-5xl font-normal leading-[1.42] sm:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p
            className={`font-invite-serif mt-1.5 text-base text-[#e6d5b8]/85 sm:text-lg ${
              /[\u0E00-\u0E7F]/.test(subtitle) ? "tracking-normal" : "tracking-wide"
            }`}
          >
            {subtitle}
          </p>
        )}

        {/* Fixed-Aspect 3D Vintage Wedding Envelope + Hidden Sliding Photo Card */}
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
          className="envelope-perspective group relative mt-8 w-full max-w-[340px] cursor-pointer pt-28 sm:max-w-[380px] sm:pt-32"
        >
          <div
            className="relative aspect-[360/230] w-full rounded-b-md border border-[#b4966e]/50 shadow-[0_28px_65px_rgba(0,0,0,0.68)]"
            style={{ backgroundColor: envBack }}
          >
            {/* Vintage Framed Photo Card: tucked completely inside when idle, glides out after flap opens */}
            <div
              className={`absolute inset-x-5 top-5 bottom-4 z-10 border border-[#bfa582] bg-[#fbf5e9] p-2 shadow-2xl transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                stage !== "idle"
                  ? "-translate-y-[42%] scale-[1.03] delay-200 shadow-[0_28px_50px_rgba(0,0,0,0.45)]"
                  : "translate-y-0"
              }`}
            >
              <div className="relative h-full w-full overflow-hidden border border-[#9b7e57]/40 bg-[#f3ead9]">
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt={title}
                    className="vintage-photo-tone h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-4 text-[#2b2118]">
                    <p className="font-invite-script text-4xl">{title}</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f160e]/80 via-[#1f160e]/25 to-transparent p-3 text-left text-[#faf1e1]">
                  <p
                    className={`font-invite-serif text-xs text-[#f0dec0]/90 sm:text-sm ${
                      /[\u0E00-\u0E7F]/.test(dateText)
                        ? "tracking-normal"
                        : "uppercase tracking-[0.22em]"
                    }`}
                  >
                    {dateText}
                  </p>
                  <p className="font-invite-script text-2xl leading-tight">{title}</p>
                </div>
              </div>
            </div>

            {/* 100% Opaque Front Envelope Pocket (matched to 360x230 ratio) */}
            <svg
              viewBox="0 0 360 230"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-b-md"
            >
              <polygon points="0,0 182,120 0,230" fill={envLeft} />
              <polygon points="360,0 178,120 360,230" fill={envRight} />
              <polygon points="0,230 180,104 360,230" fill={envBottom} />
              {/* Fold seam highlights */}
              <polyline
                points="0,230 180,104 360,230"
                fill="none"
                stroke={trimStroke}
                strokeOpacity="0.38"
                strokeWidth="1.2"
              />
              <polyline
                points="10,224 180,111 350,224"
                fill="none"
                stroke={trimStroke}
                strokeOpacity="0.22"
                strokeWidth="0.9"
                strokeDasharray="3 3"
              />
            </svg>

            {/* 3D Top Triangular Flap (y=136 overlaps y=120 pocket seam cleanly with zero gap) */}
            <div
              className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[60%]"
              style={{
                zIndex: stage !== "idle" ? 5 : 30,
                transform: stage !== "idle" ? "rotateX(-175deg)" : "rotateX(0deg)",
              }}
            >
              <svg
                viewBox="0 0 360 138"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(40,26,14,0.28)]"
              >
                <polygon points="0,0 360,0 180,136" fill={envFlap} />
                <polyline
                  points="0,0 180,136 360,0"
                  fill="none"
                  stroke={trimStroke}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <polyline
                  points="18,8 180,121 342,8"
                  fill="none"
                  stroke={trimStroke}
                  strokeOpacity="0.28"
                  strokeWidth="0.9"
                />
              </svg>

              {/* Centering wrapper (static translate) + floating animation separated inside */}
              <div
                className={`pointer-events-none absolute left-1/2 top-[92%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${
                  stage !== "idle" ? "opacity-0" : "opacity-100"
                }`}
              >
                <div className="animate-float-gentle">
                  <VintageWaxSeal
                    color={sealColor}
                    size="md"
                    monogram={monogram}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpen}
          className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-[#e6d5b8]/65 bg-[#faf3e6] px-8 py-3.5 text-sm font-medium tracking-normal text-[#2b2118] shadow-2xl transition hover:scale-[1.03] hover:bg-[#fffaf0] sm:text-base"
        >
          <MailOpen className="h-4 w-4 text-[#a31d1d]" />
          <span>{stage === "idle" ? "แตะเพื่อเปิดซองเชิญ" : "กำลังเปิดซอง..."}</span>
        </button>

        {hasMusic && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-[#e6d5b8]/85">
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

  const pocketBack = "#d5c2a5";
  const pocketSide = "#e5d7be";
  const pocketBottom = "#efe4d0";
  const trimStroke = "#9b7e57";
  const sealColor = "#a31d1d";
  const monogram = extractCoupleMonogram(title);

  // Photo glides upward out of the vintage envelope pocket as user scrolls
  const slideY = 12 - progress * 34;
  const cardScale = 0.96 + progress * 0.04;

  return (
    <div ref={containerRef} className="mx-auto mt-14 max-w-md pt-10 sm:max-w-lg sm:pt-14">
      <div className="relative px-4 pt-12 pb-6">
        {/* Back of Vintage Envelope */}
        <div
          className="relative mx-auto rounded-b-lg border border-[#b4966e]/55 shadow-2xl"
          style={{ backgroundColor: pocketBack }}
        >
          {/* Vintage Matte Framed Photo Card Emerging from Envelope */}
          <div
            className="relative z-10 mx-auto w-[85%] transition-transform duration-150 ease-out will-change-transform"
            style={{
              transform: `translate3d(0, ${slideY}px, 0) scale(${cardScale})`,
            }}
          >
            <div className="border border-[#bfa582] bg-[#fbf5e9] p-2.5 shadow-[0_20px_50px_rgba(32,20,10,0.3)] sm:p-3">
              <div className="aspect-[3/4] overflow-hidden border border-[#9b7e57]/40 bg-[#f3ead9]">
                <img
                  src={coverUrl}
                  alt={title}
                  className="vintage-photo-tone h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 100% Opaque Vintage Envelope Front Pocket */}
          <div className="relative z-20 -mt-24 h-40 w-full overflow-hidden rounded-b-lg sm:-mt-28 sm:h-44">
            <svg viewBox="0 0 400 160" preserveAspectRatio="none" className="h-full w-full">
              <polygon points="0,0 202,102 0,160" fill={pocketSide} />
              <polygon points="400,0 198,102 400,160" fill="#dfd0b6" />
              <polygon points="0,160 200,72 400,160" fill={pocketBottom} />
              <polyline
                points="0,0 200,100 400,0"
                fill="none"
                stroke={trimStroke}
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <polyline
                points="0,160 200,72 400,160"
                fill="none"
                stroke={trimStroke}
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />
            </svg>

            <div className="absolute inset-x-0 bottom-3 flex flex-col items-center gap-1.5 px-4 text-center">
              <div className="flex justify-center">
                <VintageWaxSeal
                  color={sealColor}
                  size="sm"
                  monogram={monogram}
                />
              </div>
              <p
                className={`font-invite-serif text-sm font-medium leading-snug text-[#55422d] ${
                  /[\u0E00-\u0E7F]/.test(dateText)
                    ? "tracking-normal"
                    : "uppercase tracking-[0.24em]"
                }`}
              >
                {dateText}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onReplayEnvelope}
          className="mt-5 inline-flex items-center gap-1.5 text-sm text-[var(--muted)] underline underline-offset-4 transition hover:text-[var(--text)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>เปิดดูเอฟเฟกต์ซองแต่งงานอีกครั้ง</span>
        </button>
      </div>
    </div>
  );
}
