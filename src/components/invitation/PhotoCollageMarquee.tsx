"use client";

import React from "react";
import { ScrollDriftText } from "@/components/invitation/ScrollMotion";

export interface JoinedPhotoItem {
  thumb: string;
  view: string;
  alt: string;
}

interface PhotoCollageMarqueeProps {
  photos: JoinedPhotoItem[];
  title: string;
  subtitle?: string | null;
  dateText: string;
  accentColor: string;
  onPhotoClick: (index: number) => void;
}

export function PhotoCollageMarquee({
  photos,
  title,
  subtitle,
  dateText,
  accentColor,
  onPhotoClick,
}: PhotoCollageMarqueeProps) {
  if (photos.length === 0) return null;

  // Ensure enough items so the seamless marquee fills wide viewports smoothly
  const minItems = 6;
  const normalized = [...photos];
  while (normalized.length < minItems) {
    normalized.push(...photos);
  }

  const splitRows = photos.length >= 6;
  const firstHalf = splitRows
    ? normalized.slice(0, Math.ceil(normalized.length / 2))
    : normalized;
  const secondHalf = splitRows
    ? normalized.slice(Math.ceil(normalized.length / 2))
    : [];

  const topKineticBanner = `A DAY TO REMEMBER  ✦  ${title.toUpperCase()}  ✦  ${dateText}  ✦  A LOVE TO CELEBRATE  ✦  `;
  const midKineticBanner = `${(subtitle || title).toUpperCase()}  ·  TOGETHER FOREVER  ·  ${title.toUpperCase()}  ·  `;

  return (
    <div className="marquee-hover-pause relative left-1/2 my-8 w-screen -translate-x-1/2 overflow-hidden py-4">
      {/* Top Kinetic Moving Typography Ribbon */}
      <div className="mb-4 overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/70 py-3">
        <div className="animate-marquee-text-left flex w-max items-center">
          {[0, 1, 2, 3].map((copy) => (
            <span
              key={copy}
              className="font-editorial whitespace-nowrap pr-6 text-3xl font-light italic tracking-wide sm:text-5xl md:text-6xl"
              style={{ color: copy % 2 === 1 ? accentColor : "var(--text)" }}
            >
              {topKineticBanner}
            </span>
          ))}
        </div>
      </div>

      {/* Row 1: Joined Edge-to-Edge Photos Scrolling Left */}
      <div className="overflow-hidden">
        <div className="animate-marquee-left flex w-max items-stretch gap-1.5 sm:gap-2">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-stretch gap-1.5 sm:gap-2">
              {firstHalf.map((photo, idx) => {
                const realIdx = photos.findIndex((p) => p.thumb === photo.thumb);
                const isTall = idx % 2 === 0;
                return (
                  <button
                    key={`${dup}-${idx}`}
                    type="button"
                    onClick={() => onPhotoClick(realIdx >= 0 ? realIdx : 0)}
                    className={`group relative shrink-0 overflow-hidden bg-[var(--surface)] focus:outline-none ${
                      isTall
                        ? "h-56 w-40 sm:h-72 sm:w-52 md:h-80 md:w-60"
                        : "h-56 w-64 sm:h-72 sm:w-80 md:h-80 md:w-96"
                    }`}
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/20" />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Center Scroll-Driven Kinetic Text Bridging the Joined Strips */}
      <div className="my-2 border-y border-[var(--border)] bg-[var(--bg)]/90 py-1.5">
        <ScrollDriftText
          text={`${midKineticBanner}${midKineticBanner}`}
          direction="right"
          speed={140}
          className="font-editorial text-2xl font-normal uppercase tracking-[0.22em] sm:text-4xl md:text-5xl"
        />
      </div>

      {/* Row 2 (when >= 6 photos): Counter-scrolling Joined Photos */}
      {splitRows && secondHalf.length > 0 && (
        <div className="overflow-hidden">
          <div className="animate-marquee-right flex w-max items-stretch gap-1.5 sm:gap-2">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-stretch gap-1.5 sm:gap-2">
                {secondHalf.map((photo, idx) => {
                  const realIdx = photos.findIndex((p) => p.thumb === photo.thumb);
                  const isWide = idx % 2 === 0;
                  return (
                    <button
                      key={`${dup}-r2-${idx}`}
                      type="button"
                      onClick={() => onPhotoClick(realIdx >= 0 ? realIdx : 0)}
                      className={`group relative shrink-0 overflow-hidden bg-[var(--surface)] focus:outline-none ${
                        isWide
                          ? "h-52 w-60 sm:h-64 sm:w-80 md:h-72 md:w-96"
                          : "h-52 w-40 sm:h-64 sm:w-48 md:h-72 md:w-56"
                      }`}
                    >
                      <img
                        src={photo.thumb}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/20" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Opposite Kinetic Typography Ribbon */}
      <div className="mt-4 overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/70 py-2.5">
        <div className="animate-marquee-text-right flex w-max items-center">
          {[0, 1, 2, 3].map((copy) => (
            <span
              key={copy}
              className="whitespace-nowrap pr-8 text-xs font-medium uppercase tracking-[0.34em] text-[var(--muted)] sm:text-sm"
            >
              WITH ALL OUR HEARTS WE INVITE YOU TO CELEBRATE ✦ {title.toUpperCase()} ✦
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
