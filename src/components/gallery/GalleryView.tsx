"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  Download,
  Maximize2,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import { DownloadModal } from "@/components/gallery/DownloadModal";
import { Lightbox } from "@/components/gallery/Lightbox";
import { useLocale } from "@/components/providers/LocaleProvider";
import type { GalleryDetail, GalleryPhoto, StudioSettings, ThemeMode } from "@/lib/types";

interface GalleryViewProps {
  gallery: GalleryDetail;
  settings: StudioSettings;
  isDemo?: boolean;
}

export function GalleryView({ gallery, settings, isDemo = false }: GalleryViewProps) {
  const { locale, toggleLocale, t } = useLocale();
  const [theme, setTheme] = useState<ThemeMode>(gallery.theme);
  const [activeSetId, setActiveSetId] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const getPhotoUrl = (
    photo: GalleryPhoto,
    variant: "thumb" | "view" | "original"
  ): string => {
    if (variant === "thumb" && photo.thumb_url) return photo.thumb_url;
    if (variant === "view" && photo.view_url) return photo.view_url;
    if (variant === "original" && photo.original_url) return photo.original_url;
    return `/api/media/${encodeURIComponent(gallery.slug)}/${encodeURIComponent(
      photo.drive_file_id
    )}?variant=${variant}`;
  };

  const coverUrl = useMemo(() => {
    if (gallery.cover_url) return gallery.cover_url;
    if (gallery.cover_photo_file_id) {
      return `/api/media/${encodeURIComponent(gallery.slug)}/${encodeURIComponent(
        gallery.cover_photo_file_id
      )}?variant=view`;
    }
    const first = gallery.photos[0];
    if (!first) return null;
    return getPhotoUrl(first, "view");
  }, [gallery]);

  const visiblePhotos = useMemo(() => {
    if (activeSetId === "all") return gallery.photos;
    return gallery.photos.filter((p) => p.set_id === activeSetId);
  }, [gallery.photos, activeSetId]);

  const studioLabel =
    locale === "th"
      ? `${settings.studio_name_th} · ${settings.studio_name_en}`
      : settings.studio_name_en;

  const formattedDate = useMemo(() => {
    if (!gallery.event_date) return null;
    try {
      return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(gallery.event_date));
    } catch {
      return gallery.event_date;
    }
  }, [gallery.event_date, locale]);

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300"
    >
      {/* Demo Banner */}
      {isDemo && (
        <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[var(--muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t.gallery.demoNotice}
            </span>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="underline underline-offset-4 transition hover:text-[var(--accent)]"
              >
                {t.brand.portfolioNav}
              </Link>
              <Link
                href="/admin"
                className="underline underline-offset-4 transition hover:text-[var(--accent)]"
              >
                {t.brand.adminNav}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Full-bleed Hero Cover */}
      <section className="relative flex min-h-[82vh] w-full items-end overflow-hidden bg-black text-white">
        {coverUrl && (
          <img
            src={coverUrl}
            alt={gallery.title}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              objectPosition: `${gallery.cover_focal_x}% ${gallery.cover_focal_y}%`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/35" />

        {/* Top Studio Mark */}
        <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-6 py-6 sm:px-10">
          <Link
            href="/"
            className="text-xs font-medium uppercase tracking-[0.26em] text-white/90 transition hover:text-white"
          >
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={studioLabel}
                className="h-8 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:h-9"
              />
            ) : (
              studioLabel
            )}
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
              aria-label="Toggle theme"
              className="rounded-full border border-white/25 bg-black/30 p-2 text-white/90 backdrop-blur-md transition hover:bg-white/20"
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              className="rounded-full border border-white/25 bg-black/30 px-3 py-1.5 text-[11px] font-medium tracking-[0.18em] text-white/90 backdrop-blur-md transition hover:bg-white/20"
            >
              {locale === "th" ? "EN" : "TH"}
            </button>
          </div>
        </div>

        {/* Hero Title Content */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-14 pt-24 sm:px-10 sm:pb-20">
          {formattedDate && (
            <p className="text-xs uppercase tracking-[0.28em] text-white/75">
              {formattedDate}
            </p>
          )}
          <h1 className="font-editorial mt-3 max-w-4xl text-4xl font-light leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
            {gallery.title}
          </h1>
          {gallery.subtitle && (
            <p className="mt-4 max-w-2xl text-sm tracking-wide text-white/80 sm:text-base">
              {gallery.subtitle}
            </p>
          )}
          <a
            href="#gallery-grid"
            className="mt-8 inline-flex items-center gap-2.5 border border-white/40 bg-white/10 px-6 py-3 text-xs font-medium uppercase tracking-[0.22em] text-white backdrop-blur-md transition hover:bg-white hover:text-black"
          >
            <span>{t.gallery.viewGalleryCta}</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Sticky Subfolder Tabs & Action Bar */}
      <header
        id="gallery-grid"
        className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-lg"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveSetId("all")}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs tracking-wider transition ${
                activeSetId === "all"
                  ? "bg-[var(--text)] text-[var(--bg)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {t.gallery.allPhotos} ({gallery.photos.length})
            </button>
            {gallery.sets.map((set) => (
              <button
                key={set.id}
                type="button"
                onClick={() => setActiveSetId(set.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs tracking-wider transition ${
                  activeSetId === set.id
                    ? "bg-[var(--text)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {set.name} ({set.photo_count})
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              {theme === "light" ? (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{t.gallery.themeDark}</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{t.gallery.themeLight}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium tracking-wider text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              {locale === "th" ? "EN" : "TH"}
            </button>

            {gallery.allow_download && gallery.photos.length > 0 && (
              <button
                type="button"
                onClick={() => setShowDownloadModal(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-4 py-1.5 text-xs font-medium tracking-wider text-[var(--bg)] transition hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.gallery.downloadAll}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Masonry Photo Grid */}
      <main className="mx-auto max-w-7xl px-3 py-8 sm:px-8 sm:py-12">
        {visiblePhotos.length === 0 ? (
          <div className="border border-dashed border-[var(--border)] py-24 text-center text-sm text-[var(--muted)]">
            No photos found in this set.
          </div>
        ) : (
          <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
            {visiblePhotos.map((photo, index) => (
              <figure
                key={photo.id}
                className="group relative mb-3 break-inside-avoid overflow-hidden bg-[var(--surface)] sm:mb-4"
                style={{
                  aspectRatio: `${photo.width || 3} / ${photo.height || 2}`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="block h-full w-full text-left focus:outline-none"
                >
                  <img
                    src={getPhotoUrl(photo, "thumb")}
                    alt={photo.filename}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/25" />
                  <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white opacity-0 backdrop-blur-md transition duration-200 group-hover:opacity-100">
                    <Maximize2 className="h-3 w-3" />
                  </span>
                </button>

                {gallery.allow_download && (
                  <a
                    href={getPhotoUrl(photo, "original")}
                    download={photo.filename}
                    onClick={(e) => e.stopPropagation()}
                    title={t.gallery.downloadSingle}
                    className="absolute bottom-3 right-3 rounded-full bg-black/60 p-2 text-white opacity-0 backdrop-blur-md transition duration-200 hover:bg-black group-hover:opacity-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                )}
              </figure>
            ))}
          </div>
        )}
      </main>

      {/* Studio Footer */}
      <footer className="border-t border-[var(--border)] py-10 text-center text-xs text-[var(--muted)]">
        {settings.logo_url ? (
          <img
            src={settings.logo_url}
            alt={studioLabel}
            className="mx-auto h-8 w-auto object-contain"
          />
        ) : (
          <p className="font-editorial text-lg text-[var(--text)]">{studioLabel}</p>
        )}
        <p className="mt-2 opacity-75">
          {locale === "th" ? settings.tagline_th : settings.tagline_en}
        </p>
      </footer>

      {/* Full-Screen Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={visiblePhotos}
          currentIndex={lightboxIndex}
          allowDownload={gallery.allow_download}
          getPhotoUrl={getPhotoUrl}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(next) => setLightboxIndex(next)}
        />
      )}

      {/* Client-side ZIP Download Modal */}
      {showDownloadModal && (
        <DownloadModal
          galleryTitle={gallery.title}
          gallerySlug={gallery.slug}
          sets={gallery.sets}
          photos={gallery.photos}
          externalDownloadUrl={gallery.external_download_url}
          getPhotoUrl={getPhotoUrl}
          onClose={() => setShowDownloadModal(false)}
        />
      )}
    </div>
  );
}
