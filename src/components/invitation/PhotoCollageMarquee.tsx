"use client";

import { FadeCycleText, ScrollReveal } from "@/components/invitation/ScrollMotion";
import { VintageDivider } from "@/components/invitation/VintageOrnament";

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
  highlightColor?: string;
  onPhotoClick: (index: number) => void;
}

function buildLoopItems(
  indexed: Array<{ item: JoinedPhotoItem; index: number }>
) {
  if (indexed.length === 0) return [];
  let base = [...indexed];
  while (base.length < 6) {
    base = [...base, ...indexed];
  }
  // Duplicate once so translateX(-50%) loops seamlessly
  return [...base, ...base];
}

export function PhotoCollageMarquee({
  photos,
  title,
  subtitle,
  dateText,
  accentColor,
  highlightColor,
  onPhotoClick,
}: PhotoCollageMarqueeProps) {
  if (!photos || photos.length === 0) return null;

  const displayHighlight = highlightColor || accentColor;
  const middleQuoteText = subtitle?.trim() ? subtitle : title;
  const middleQuoteHasThai = /[\u0E00-\u0E7F]/.test(middleQuoteText);
  const dateHasThai = /[\u0E00-\u0E7F]/.test(dateText);

  const indexedPhotos = photos.map((item, index) => ({ item, index }));
  const rowOneSource =
    indexedPhotos.length >= 6
      ? indexedPhotos.filter((_, idx) => idx % 2 === 0)
      : indexedPhotos;
  const rowTwoSource =
    indexedPhotos.length >= 6
      ? indexedPhotos.filter((_, idx) => idx % 2 === 1)
      : [...indexedPhotos].reverse();

  const rowOneLoop = buildLoopItems(rowOneSource);
  const rowTwoLoop = buildLoopItems(rowTwoSource);

  const fadePhrases = [
    title,
    dateText,
    subtitle || "A Celebration of Love",
    "Forever Begins Here",
  ].filter((p): p is string => Boolean(p && p.trim().length > 0));

  return (
    <section className="relative overflow-hidden py-10 sm:py-14">
      {/* Top Fade Editorial Title */}
      <ScrollReveal variant="fade" className="mx-auto mb-6 max-w-4xl px-6 text-center">
        <p
          style={{ color: displayHighlight }}
          className="font-invite-banner text-sm font-light uppercase tracking-[0.38em] sm:text-base sm:tracking-[0.48em]"
        >
          <FadeCycleText phrases={fadePhrases} intervalMs={3800} />
        </p>
      </ScrollReveal>

      {/* Joined Photo Strip Row 1 */}
      <div className="marquee-hover-pause overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="animate-marquee-left flex w-max">
          {rowOneLoop.map(({ item, index }, loopIdx) => (
            <button
              key={`row1-${index}-${loopIdx}`}
              type="button"
              onClick={() => onPhotoClick(index)}
              aria-label={item.alt}
              className="group relative h-52 w-40 shrink-0 overflow-hidden border-r border-[var(--border)] bg-[var(--surface)] p-1.5 focus:outline-none sm:h-72 sm:w-56 sm:p-2 md:h-80 md:w-64"
            >
              <div className="relative h-full w-full overflow-hidden border border-[var(--border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumb}
                  alt={item.alt}
                  loading="lazy"
                  className="vintage-photo-tone h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Middle Fade Quote / Date Divider */}
      <ScrollReveal
        variant="fade"
        delay={120}
        className="mx-auto my-6 max-w-4xl px-6 text-center sm:my-8"
      >
        <VintageDivider color={displayHighlight} className="mb-4" />
        <p
          className={`font-invite-banner text-2xl font-light leading-[1.5] text-[var(--text)] opacity-90 sm:text-4xl md:text-5xl ${
            middleQuoteHasThai
              ? "tracking-normal"
              : "uppercase tracking-[0.35em] sm:tracking-[0.45em]"
          }`}
        >
          {middleQuoteText}
        </p>
        {dateText ? (
          <p
            style={{ color: displayHighlight }}
            className={`font-invite-serif mt-4 text-base font-medium leading-[1.55] sm:text-lg ${
              dateHasThai ? "tracking-normal" : "uppercase tracking-[0.32em]"
            }`}
          >
            {dateText}
          </p>
        ) : null}
        <VintageDivider color={displayHighlight} className="mt-4" />
      </ScrollReveal>

      {/* Joined Photo Strip Row 2 (shown when enough photos exist) */}
      {indexedPhotos.length >= 2 ? (
        <div className="marquee-hover-pause overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]">
          <div className="animate-marquee-right flex w-max">
            {rowTwoLoop.map(({ item, index }, loopIdx) => (
              <button
                key={`row2-${index}-${loopIdx}`}
                type="button"
                onClick={() => onPhotoClick(index)}
                aria-label={item.alt}
                className="group relative h-48 w-56 shrink-0 overflow-hidden border-r border-[var(--border)] bg-[var(--surface)] p-1.5 focus:outline-none sm:h-64 sm:w-72 sm:p-2 md:h-72 md:w-80"
              >
                <div className="relative h-full w-full overflow-hidden border border-[var(--border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumb}
                    alt={item.alt}
                    loading="lazy"
                    className="vintage-photo-tone h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Bottom Fade Caption */}
      <ScrollReveal
        variant="fade"
        delay={180}
        className="mx-auto mt-6 max-w-3xl px-6 text-center"
      >
        <FadeCycleText
          phrases={[
            "Moments Captured Together",
            title,
            dateText || "With Love & Gratitude",
          ]}
          intervalMs={4600}
          style={{ color: displayHighlight }}
          className="font-invite-banner text-sm font-light uppercase tracking-[0.38em] sm:text-base sm:tracking-[0.48em]"
        />
      </ScrollReveal>
    </section>
  );
}
