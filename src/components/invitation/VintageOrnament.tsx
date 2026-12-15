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
  size = "md",
}: {
  size?: "sm" | "md";
}) {
  const px = size === "sm" ? 52 : 72;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/wax-seal.png"
      alt=""
      width={px}
      height={px}
      style={{ width: px, height: px }}
      draggable={false}
      aria-hidden="true"
      className="select-none object-contain drop-shadow-[0_6px_12px_rgba(20,4,4,0.45)]"
    />
  );
}
