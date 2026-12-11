"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlideVisual {
  src: string;
  alt: string;
  focalX?: number;
  focalY?: number;
}

interface HeroSlideshowProps {
  slides: HeroSlideVisual[];
  studioNameEn: string;
  studioNameTh: string;
  fallbackSrc: string;
}

const SLIDE_INTERVAL_MS = 4500;

export function HeroSlideshow({
  slides,
  studioNameEn,
  studioNameTh,
  fallbackSrc,
}: HeroSlideshowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [brokenIndices, setBrokenIndices] = useState<Record<number, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    setActiveIndex(0);
    setBrokenIndices({});
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className="group relative aspect-[4/5] overflow-hidden border border-[var(--border)] bg-[var(--surface)] select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || count <= 1) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = endX - touchStartX.current;
        if (Math.abs(diff) > 45) {
          if (diff > 0) goPrev();
          else goNext();
        }
        touchStartX.current = null;
      }}
    >
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        const imgSrc = brokenIndices[idx] ? fallbackSrc : slide.src;
        return (
          <img
            key={`${slide.src}-${idx}`}
            src={imgSrc}
            alt={slide.alt}
            onError={() => {
              if (!brokenIndices[idx]) {
                setBrokenIndices((prev) => ({ ...prev, [idx]: true }));
              }
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-out ${
              isActive ? "opacity-100 scale-[1.04]" : "pointer-events-none opacity-0 scale-100"
            }`}
            style={{
              objectPosition: `${slide.focalX ?? 50}% ${slide.focalY ?? 50}%`,
            }}
          />
        );
      })}

      {/* Prev / Next arrows on hover */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-black/35 p-2 text-white/90 opacity-0 backdrop-blur-md transition hover:bg-black/60 group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/25 bg-black/35 p-2 text-white/90 opacity-0 backdrop-blur-md transition hover:bg-black/60 group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Editorial bottom caption & progress indicators */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6 text-white">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-white/80">
              {studioNameEn}
            </p>
            <p className="font-editorial mt-1 text-2xl font-light">
              {studioNameTh}
            </p>
          </div>

          {count > 1 && (
            <span className="text-[11px] tracking-[0.2em] text-white/80">
              {String(safeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          )}
        </div>

        {count > 1 && (
          <div className="pointer-events-auto mt-3.5 flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === safeIndex
                    ? "flex-[2] bg-white"
                    : "flex-1 bg-white/35 hover:bg-white/65"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
