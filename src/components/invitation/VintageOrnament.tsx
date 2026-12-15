"use client";

import React from "react";

const IGNORED_WORDS = new Set([
  "the",
  "of",
  "wedding",
  "mr",
  "mrs",
  "ms",
  "miss",
  "dr",
  "khun",
  "bride",
  "groom",
  "คุณ",
  "นาย",
  "นาง",
  "นางสาว",
  "ว่าที่",
  "งานแต่ง",
  "งานแต่งงาน",
  "งานมงคลสมรส",
  "พิธีมงคลสมรส",
  "เชิญร่วมงาน",
]);

function extractWordInitial(rawWord: string): string {
  const cleaned = rawWord.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
  if (!cleaned) return "";
  // Skip leading Thai pre-consonant vowels (เ แ โ ใ ไ) so e.g. "เกมส์" -> "ก"
  const thaiConsonant = cleaned.match(/[\u0E01-\u0E2E]/);
  if (thaiConsonant) return thaiConsonant[0];
  const latinOrLetter = cleaned.match(/\p{L}/u);
  return latinOrLetter ? latinOrLetter[0].toUpperCase() : "";
}

function getMeaningfulWords(segment: string): string[] {
  return segment
    .trim()
    .split(/[\s.,_—–-]+/)
    .map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""))
    .filter((w) => w.length > 0 && !IGNORED_WORDS.has(w.toLowerCase()));
}

/**
 * Extract couple monogram initials from invitation title, e.g. "Palm & Game" -> "P&G".
 */
export function extractCoupleMonogram(title?: string | null): string {
  const raw = (title || "").trim();
  if (!raw) return "";

  const parts = raw
    .split(/\s*(?:&|\+|×|♡|❤|\/|\band\b|\sและ\s|\sกับ\s)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    const leftWords = getMeaningfulWords(parts[0]);
    const rightWords = getMeaningfulWords(parts[1]);
    const leftWord = leftWords[leftWords.length - 1] || parts[0];
    const rightWord = rightWords[0] || parts[1];
    const leftInitial = extractWordInitial(leftWord);
    const rightInitial = extractWordInitial(rightWord);
    if (leftInitial && rightInitial) {
      return `${leftInitial}&${rightInitial}`;
    }
    return leftInitial || rightInitial;
  }

  const words = getMeaningfulWords(raw);
  if (words.length >= 2) {
    const a = extractWordInitial(words[0]);
    const b = extractWordInitial(words[1]);
    return `${a}${b}`;
  }
  if (words.length === 1) {
    return extractWordInitial(words[0]);
  }
  return extractWordInitial(raw);
}

export function VintageDivider({
  className = "",
  color,
}: {
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={`mx-auto flex items-center justify-center gap-3 ${className}`}
      style={color ? { color } : undefined}
      aria-hidden="true"
    >
      <span className="h-px w-12 bg-current opacity-35 sm:w-20" />
      <svg
        width="34"
        height="14"
        viewBox="0 0 34 14"
        fill="none"
        className="shrink-0 opacity-75"
      >
        <path
          d="M17 1.5L21 7L17 12.5L13 7L17 1.5Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="17" cy="7" r="1.5" fill="currentColor" />
        <path
          d="M1 7H10.5M23.5 7H33"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
        <circle cx="9.5" cy="7" r="1" fill="currentColor" opacity="0.7" />
        <circle cx="24.5" cy="7" r="1" fill="currentColor" opacity="0.7" />
      </svg>
      <span className="h-px w-12 bg-current opacity-35 sm:w-20" />
    </div>
  );
}

export function VintageCornerFrames({
  className = "",
  color,
}: {
  className?: string;
  color?: string;
}) {
  const cornerSvg = (rotateClass: string, posClass: string) => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className={`pointer-events-none absolute ${posClass} ${rotateClass} opacity-45`}
      style={color ? { color } : undefined}
      aria-hidden="true"
    >
      <path
        d="M1.5 18.5V3.5C1.5 2.4 2.4 1.5 3.5 1.5H18.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M5 14V5.8C5 5.36 5.36 5 5.8 5H14"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.75"
      />
      <circle cx="5.5" cy="5.5" r="1.1" fill="currentColor" />
    </svg>
  );

  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      {cornerSvg("", "left-2.5 top-2.5")}
      {cornerSvg("rotate-90", "right-2.5 top-2.5")}
      {cornerSvg("-rotate-90", "bottom-2.5 left-2.5")}
      {cornerSvg("rotate-180", "bottom-2.5 right-2.5")}
    </div>
  );
}

export function VintageWaxSeal({
  color = "#a31d1d",
  size = "md",
  monogram = "",
}: {
  color?: string;
  size?: "sm" | "md";
  monogram?: string;
}) {
  const px = size === "sm" ? 50 : 64;
  const uid = React.useId().replace(/:/g, "");
  const cleanMono = monogram.trim();
  const ampersandParts = cleanMono.includes("&") ? cleanMono.split("&") : null;

  const renderMonogramTspans = () => {
    if (ampersandParts && ampersandParts.length === 2) {
      return (
        <>
          <tspan>{ampersandParts[0]}</tspan>
          <tspan fontSize="11.5" fontStyle="italic" dx="0.6" dy="0.4">
            &amp;
          </tspan>
          <tspan dx="0.6" dy="-0.4">
            {ampersandParts[1]}
          </tspan>
        </>
      );
    }
    return cleanMono;
  };

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      className="drop-shadow-[0_7px_14px_rgba(20,4,4,0.52)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`wax-${uid}`} cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e46060" stopOpacity="0.65" />
          <stop offset="42%" stopColor={color} stopOpacity="1" />
          <stop offset="82%" stopColor="#751010" stopOpacity="1" />
          <stop offset="100%" stopColor="#3d0505" stopOpacity="1" />
        </radialGradient>
        <radialGradient id={`wax-well-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#8c1515" stopOpacity="0.45" />
          <stop offset="85%" stopColor="#4f0808" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2c0303" stopOpacity="0.6" />
        </radialGradient>
      </defs>

      {/* Organic scalloped melted wax rim */}
      <path
        d="M32 3C36.8 3 39.6 5.2 44 4.8C48.8 4.4 51.8 7.8 54.6 11.4C57.6 15.2 60.4 18.4 60 23.4C59.6 28 61.8 31 61.2 35.6C60.6 40.2 58.2 43.4 56 47.4C53.6 51.6 50.6 55.6 45.8 57.2C41.2 58.8 37.8 61.2 32.8 60.8C27.8 60.4 24.4 59.2 20 57.4C15.2 55.4 11 52.8 8.6 48.2C6.2 43.6 3.2 40 3.6 34.8C4 29.8 2.4 26.4 3.4 21.6C4.4 16.8 7.6 13.8 10.8 10.2C14.2 6.4 18.2 4.6 23 4.6C27 4.6 28.6 3 32 3Z"
        fill={color}
      />
      <path
        d="M32 3C36.8 3 39.6 5.2 44 4.8C48.8 4.4 51.8 7.8 54.6 11.4C57.6 15.2 60.4 18.4 60 23.4C59.6 28 61.8 31 61.2 35.6C60.6 40.2 58.2 43.4 56 47.4C53.6 51.6 50.6 55.6 45.8 57.2C41.2 58.8 37.8 61.2 32.8 60.8C27.8 60.4 24.4 59.2 20 57.4C15.2 55.4 11 52.8 8.6 48.2C6.2 43.6 3.2 40 3.6 34.8C4 29.8 2.4 26.4 3.4 21.6C4.4 16.8 7.6 13.8 10.8 10.2C14.2 6.4 18.2 4.6 23 4.6C27 4.6 28.6 3 32 3Z"
        fill={`url(#wax-${uid})`}
      />

      {/* Recessed signet stamp well */}
      <circle cx="32" cy="32" r="20.5" fill={`url(#wax-well-${uid})`} />

      {/* Outer warm antique gold/ivory rim & inner recessed shadow ring */}
      <circle
        cx="32"
        cy="32"
        r="21"
        fill="none"
        stroke="#f7e6c4"
        strokeOpacity="0.62"
        strokeWidth="1.4"
      />
      <circle
        cx="32"
        cy="32"
        r="18.2"
        fill="none"
        stroke="#2a0303"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />

      {cleanMono ? (
        <>
          {/* Pressed shadow layer */}
          <text
            x="32"
            y="33.4"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#2b0404"
            fillOpacity="0.72"
            fontSize="14.5"
            fontWeight="600"
            letterSpacing="0.8"
            style={{
              fontFamily:
                "var(--font-invite-serif), var(--font-invite-thai-serif), Georgia, serif",
            }}
          >
            {renderMonogramTspans()}
          </text>
          {/* Highlighted embossed ivory-gold initials */}
          <text
            x="32"
            y="32.3"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#faefd9"
            fillOpacity="0.96"
            fontSize="14.5"
            fontWeight="600"
            letterSpacing="0.8"
            style={{
              fontFamily:
                "var(--font-invite-serif), var(--font-invite-thai-serif), Georgia, serif",
            }}
          >
            {renderMonogramTspans()}
          </text>
        </>
      ) : (
        <path
          d="M32 41.2C32 41.2 22 34.8 22 28.1C22 24.9 24.4 22.6 27.3 22.6C29.3 22.6 31 23.7 32 25.3C33 23.7 34.7 22.6 36.7 22.6C39.6 22.6 42 24.9 42 28.1C42 34.8 32 41.2 32 41.2Z"
          fill="#faefd9"
          fillOpacity="0.92"
        />
      )}
    </svg>
  );
}
