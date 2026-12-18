"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  PACKAGE_CATEGORIES,
  getStudioMediaUrl,
} from "@/lib/studio-content-defaults";
import type { Locale, PackageCategory, PhotoPackage } from "@/lib/types";

interface PackagesSectionProps {
  packages: PhotoPackage[];
  locale: Locale;
  onInquirePackage: (packageTitle: string) => void;
}

interface LightboxPhoto {
  thumb: string;
  view: string;
  alt: string;
  packageTitle: string;
}

export function PackagesSection({
  packages,
  locale,
  onInquirePackage,
}: PackagesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | PackageCategory>(
    "all"
  );
  const [lightboxState, setLightboxState] = useState<{
    photos: LightboxPhoto[];
    index: number;
  } | null>(null);

  const filteredPackages = useMemo(() => {
    if (activeCategory === "all") return packages;
    return packages.filter((p) => p.category === activeCategory);
  }, [packages, activeCategory]);

  useEffect(() => {
    if (!lightboxState) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxState(null);
      } else if (e.key === "ArrowLeft") {
        setLightboxState((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.photos.length) % prev.photos.length,
              }
            : null
        );
      } else if (e.key === "ArrowRight") {
        setLightboxState((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index + 1) % prev.photos.length,
              }
            : null
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxState]);

  const getCategoryLabel = (cat: PackageCategory) => {
    const found = PACKAGE_CATEGORIES.find((c) => c.value === cat);
    if (!found) return cat;
    return locale === "th" ? found.labelTh : found.labelEn;
  };

  return (
    <section
      id="packages"
      className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Section Header */}
        <ScrollReveal variant="up">
          <div className="flex flex-col gap-6 border-b border-[var(--border)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--accent)]">
              Packages &amp; Rates
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-light sm:text-4xl">
              {locale === "th"
                ? "แพ็คเกจถ่ายภาพ & เรทราคา"
                : "Photography Packages & Rates"}
            </h2>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`border px-3.5 py-2 text-xs font-medium transition ${
                activeCategory === "all"
                  ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              {locale === "th" ? "ทั้งหมด" : "All"} ({packages.length})
            </button>
            {PACKAGE_CATEGORIES.map((cat) => {
              const count = packages.filter(
                (p) => p.category === cat.value
              ).length;
              if (count === 0) return null;
              const active = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={`border px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                  }`}
                >
                  {locale === "th" ? cat.labelTh : cat.labelEn} ({count})
                </button>
              );
            })}
          </div>
        </div>
        </ScrollReveal>

        {/* Packages Grid */}
        {filteredPackages.length === 0 ? (
          <div className="mt-10 border border-[var(--border)] bg-[var(--bg)] p-10 text-center text-sm text-[var(--muted)]">
            {locale === "th"
              ? "ยังไม่มีแพ็คเกจในหมวดหมู่นี้"
              : "No packages available in this category yet."}
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {filteredPackages.map((pkg, pkgIdx) => {
              const sampleVisuals: LightboxPhoto[] = (pkg.sample_photos || [])
                .map((item, idx) => {
                  const thumb = getStudioMediaUrl(item, "thumb");
                  const view = getStudioMediaUrl(item, "view");
                  if (!thumb || !view) return null;
                  return {
                    thumb,
                    view,
                    alt: item.filename || `${pkg.title} ${idx + 1}`,
                    packageTitle: pkg.title,
                  };
                })
                .filter((x): x is LightboxPhoto => x !== null);

              return (
                <ScrollReveal
                  key={`${activeCategory}-${pkg.id}`}
                  variant="up"
                  delay={(pkgIdx % 2) * 100}
                  className="h-full"
                >
                  <article
                    className={`flex h-full flex-col justify-between border bg-[var(--bg)] p-6 transition sm:p-8 ${
                      pkg.is_featured
                        ? "border-[var(--accent)] shadow-sm"
                        : "border-[var(--border)] hover:border-[var(--accent)]"
                    }`}
                  >
                  <div>
                    {/* Top badges & rate */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
                            {getCategoryLabel(pkg.category)}
                          </span>
                          {pkg.is_featured && (
                            <span className="inline-flex items-center gap-1 border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--accent)]">
                              <Sparkles className="h-2.5 w-2.5" />
                              {locale === "th" ? "แนะนำ" : "Popular"}
                            </span>
                          )}
                        </div>
                        <h3 className="font-editorial mt-2 text-2xl font-normal sm:text-3xl">
                          {pkg.title}
                        </h3>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-editorial text-3xl font-normal text-[var(--text)]">
                          {pkg.price_label}
                        </p>
                        {pkg.duration_label && (
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--muted)]">
                            <Clock className="h-3 w-3 text-[var(--accent)]" />
                            <span>{pkg.duration_label}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    {pkg.description && (
                      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--muted)]">
                        {pkg.description}
                      </p>
                    )}

                    {/* Features checklist */}
                    {pkg.features.length > 0 && (
                      <ul className="mt-5 space-y-2.5 text-sm">
                        {pkg.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                            <span className="text-[var(--text)]">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Sample Photos Mini Gallery */}
                    {sampleVisuals.length > 0 && (
                      <div className="mt-6">
                        <p className="mb-2.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">
                          <Camera className="h-3.5 w-3.5 text-[var(--accent)]" />
                          <span>
                            {locale === "th"
                              ? `ตัวอย่างผลงาน (${sampleVisuals.length} ภาพ · คลิกเพื่อขยาย)`
                              : `Sample Gallery (${sampleVisuals.length} photos · Click to view)`}
                          </span>
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {sampleVisuals.slice(0, 6).map((photo, idx) => (
                            <button
                              key={`${pkg.id}-sample-${idx}`}
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  photos: sampleVisuals,
                                  index: idx,
                                })
                              }
                              className="group relative aspect-[4/3] overflow-hidden border border-[var(--border)] bg-[var(--surface)] focus:outline-none"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.thumb}
                                alt={photo.alt}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              {idx === 5 && sampleVisuals.length > 6 && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-medium text-white">
                                  +{sampleVisuals.length - 6}
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Inquire CTA */}
                  <div className="mt-6 border-t border-[var(--border)] pt-5">
                    <button
                      type="button"
                      onClick={() => onInquirePackage(pkg.title)}
                      className="inline-flex w-full items-center justify-center gap-2 bg-[var(--text)] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90 sm:w-auto"
                    >
                      <span>
                        {locale === "th"
                          ? "สอบถาม / จองแพ็คเกจนี้"
                          : "Inquire About This Package"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Package Sample Photo Lightbox */}
      {lightboxState && lightboxState.photos[lightboxState.index] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxState(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxState(null)}
            aria-label="Close"
            className="fixed right-5 top-5 rounded-full border border-white/25 bg-black/60 p-2.5 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {lightboxState.photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          index:
                            (prev.index - 1 + prev.photos.length) %
                            prev.photos.length,
                        }
                      : null
                  )
                }
                aria-label="Previous"
                className="fixed left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-black/60 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index + 1) % prev.photos.length,
                        }
                      : null
                  )
                }
                aria-label="Next"
                className="fixed right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-black/60 p-2.5 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="flex max-h-[88vh] max-w-5xl flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxState.photos[lightboxState.index].view}
              alt={lightboxState.photos[lightboxState.index].alt}
              className="max-h-[80vh] w-auto max-w-full object-contain shadow-2xl"
            />
            <p className="mt-3 text-xs tracking-wider text-white/75">
              {lightboxState.photos[lightboxState.index].packageTitle} —{" "}
              {lightboxState.index + 1} / {lightboxState.photos.length}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
