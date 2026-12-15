"use client";

import React from "react";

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
  color = "#7c2f2c",
  size = "md",
}: {
  color?: string;
  size?: "sm" | "md";
}) {
  const px = size === "sm" ? 40 : 54;
  const uid = React.useId().replace(/:/g, "");

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`wax-${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="48%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor="#1f0a09" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      {/* Organic scalloped wax edge */}
      <path
        d="M32 3C36.8 3 39.6 5.2 44 4.8C48.8 4.4 51.8 7.8 54.6 11.4C57.6 15.2 60.4 18.4 60 23.4C59.6 28 61.8 31 61.2 35.6C60.6 40.2 58.2 43.4 56 47.4C53.6 51.6 50.6 55.6 45.8 57.2C41.2 58.8 37.8 61.2 32.8 60.8C27.8 60.4 24.4 59.2 20 57.4C15.2 55.4 11 52.8 8.6 48.2C6.2 43.6 3.2 40 3.6 34.8C4 29.8 2.4 26.4 3.4 21.6C4.4 16.8 7.6 13.8 10.8 10.2C14.2 6.4 18.2 4.6 23 4.6C27 4.6 28.6 3 32 3Z"
        fill={color}
      />
      <path
        d="M32 3C36.8 3 39.6 5.2 44 4.8C48.8 4.4 51.8 7.8 54.6 11.4C57.6 15.2 60.4 18.4 60 23.4C59.6 28 61.8 31 61.2 35.6C60.6 40.2 58.2 43.4 56 47.4C53.6 51.6 50.6 55.6 45.8 57.2C41.2 58.8 37.8 61.2 32.8 60.8C27.8 60.4 24.4 59.2 20 57.4C15.2 55.4 11 52.8 8.6 48.2C6.2 43.6 3.2 40 3.6 34.8C4 29.8 2.4 26.4 3.4 21.6C4.4 16.8 7.6 13.8 10.8 10.2C14.2 6.4 18.2 4.6 23 4.6C27 4.6 28.6 3 32 3Z"
        fill={`url(#wax-${uid})`}
      />
      {/* Embossed inner seal ring */}
      <circle
        cx="32"
        cy="32"
        r="20"
        fill="none"
        stroke="#f7ebd8"
        strokeOpacity="0.48"
        strokeWidth="1.4"
      />
      <circle
        cx="32"
        cy="32"
        r="17"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      {/* Wax crest heart */}
      <path
        d="M32 41.2C32 41.2 22 34.8 22 28.1C22 24.9 24.4 22.6 27.3 22.6C29.3 22.6 31 23.7 32 25.3C33 23.7 34.7 22.6 36.7 22.6C39.6 22.6 42 24.9 42 28.1C42 34.8 32 41.2 32 41.2Z"
        fill="#f7ebd8"
        fillOpacity="0.92"
      />
    </svg>
  );
}
