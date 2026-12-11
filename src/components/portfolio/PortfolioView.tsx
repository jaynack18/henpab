"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Camera, Instagram, Mail, MessageCircle, Phone, Sparkles } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { GallerySummary, StudioSettings } from "@/lib/types";

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";

interface PortfolioViewProps {
  settings: StudioSettings;
  galleries: GallerySummary[];
}

export function PortfolioView({ settings, galleries }: PortfolioViewProps) {
  const { locale, toggleLocale, t } = useLocale();

  const featuredGallery = galleries.find((g) => Boolean(g.cover_photo_file_id)) ?? null;
  const resolvedHeroUrl =
    settings.hero_image_url?.trim() ||
    (featuredGallery?.cover_photo_file_id
      ? `/api/media/${encodeURIComponent(featuredGallery.slug)}/${encodeURIComponent(
          featuredGallery.cover_photo_file_id
        )}?variant=view`
      : DEFAULT_HERO_IMAGE);

  const [heroSrc, setHeroSrc] = useState(resolvedHeroUrl);

  useEffect(() => {
    setHeroSrc(resolvedHeroUrl);
  }, [resolvedHeroUrl]);

  const useFeaturedFocal =
    !settings.hero_image_url?.trim() && Boolean(featuredGallery?.cover_photo_file_id);

  const studioPrimary =
    locale === "th" ? settings.studio_name_th : settings.studio_name_en;
  const studioSecondary =
    locale === "th" ? settings.studio_name_en : settings.studio_name_th;
  const tagline = locale === "th" ? settings.tagline_th : settings.tagline_en;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    try {
      return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Editorial Top Nav */}
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10">
          <Link href="/" className="flex items-center gap-3">
            {settings.logo_url ? (
              <div className="flex items-center gap-3">
                <img
                  src={settings.logo_url}
                  alt={studioPrimary}
                  className="h-9 w-auto object-contain sm:h-10"
                />
                <span className="hidden border-l border-[var(--border)] pl-3 text-[10px] uppercase tracking-[0.26em] text-[var(--muted)] sm:inline">
                  {settings.studio_name_en}
                </span>
              </div>
            ) : (
              <>
                <div className="flex h-8 w-8 items-center justify-center border border-[var(--border)] text-[var(--accent)]">
                  <Camera className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <span className="block text-sm font-medium tracking-[0.14em]">
                    {studioPrimary}
                  </span>
                  {studioSecondary && studioSecondary !== studioPrimary && (
                    <span className="block text-[10px] uppercase tracking-[0.26em] text-[var(--muted)]">
                      {studioSecondary}
                    </span>
                  )}
                </div>
              </>
            )}
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/demo"
              className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] transition hover:text-[var(--text)]"
            >
              {t.brand.demoNav}
            </Link>
            <Link
              href="/admin"
              className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] transition hover:text-[var(--text)]"
            >
              {t.brand.adminNav}
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={toggleLocale}
              className="rounded-full border border-[var(--border)] px-3 py-1 text-[11px] font-medium tracking-wider transition hover:border-[var(--accent)]"
            >
              {locale === "th" ? "EN" : "TH"}
            </button>
          </nav>
        </div>
      </header>

      {/* Studio Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {t.home.eyebrow}
            </p>
            <h1 className="font-editorial mt-4 whitespace-pre-line text-4xl font-light leading-[1.12] tracking-tight sm:text-6xl">
              {t.home.headline}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {tagline || t.home.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.home.exploreDemo}</span>
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 border border-[var(--border)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] transition hover:border-[var(--accent)]"
              >
                <span>{t.home.openAdmin}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              <img
                src={heroSrc}
                alt={studioPrimary}
                onError={() => {
                  if (heroSrc !== DEFAULT_HERO_IMAGE) {
                    setHeroSrc(DEFAULT_HERO_IMAGE);
                  }
                }}
                className="h-full w-full object-cover"
                style={
                  useFeaturedFocal && featuredGallery
                    ? {
                        objectPosition: `${featuredGallery.cover_focal_x}% ${featuredGallery.cover_focal_y}%`,
                      }
                    : undefined
                }
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent p-6 text-white">
                <p className="text-[10px] uppercase tracking-[0.28em] text-white/80">
                  {settings.studio_name_en}
                </p>
                <p className="font-editorial mt-1 text-2xl font-light">
                  {settings.studio_name_th}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Galleries Showcase */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="flex items-end justify-between border-b border-[var(--border)] pb-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--accent)]">
                Portfolio
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-light sm:text-4xl">
                {t.home.featuredTitle}
              </h2>
            </div>
            <Link
              href="/demo"
              className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] underline underline-offset-4 transition hover:text-[var(--text)]"
            >
              {t.home.exploreDemo}
            </Link>
          </div>

          {galleries.length === 0 ? (
            <div className="mt-12 grid gap-8 border border-[var(--border)] bg-[var(--bg)] p-8 sm:grid-cols-12 sm:items-center sm:p-12">
              <div className="sm:col-span-7">
                <h3 className="font-editorial text-2xl font-normal sm:text-3xl">
                  {t.home.featuredEmptyTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {t.home.featuredEmptyDesc}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
                  >
                    <span>{t.home.exploreDemo}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <Link
                href="/demo"
                className="group relative aspect-[16/10] overflow-hidden border border-[var(--border)] sm:col-span-5"
              >
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80"
                  alt="Demo Gallery"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="inline-block border border-white/40 bg-black/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em]">
                    {t.brand.demoBadge}
                  </span>
                  <p className="font-editorial mt-1.5 text-xl">
                    Ploy &amp; Non — The Glasshouse Wedding
                  </p>
                </div>
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {galleries.map((gal) => {
                const coverSrc = gal.cover_photo_file_id
                  ? `/api/media/${encodeURIComponent(gal.slug)}/${encodeURIComponent(
                      gal.cover_photo_file_id
                    )}?variant=thumb`
                  : null;
                return (
                  <Link
                    key={gal.id}
                    href={`/g/${gal.slug}`}
                    className="group block border border-[var(--border)] bg-[var(--bg)] transition hover:border-[var(--accent)]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[var(--surface)]">
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={gal.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          style={{
                            objectPosition: `${gal.cover_focal_x}% ${gal.cover_focal_y}%`,
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[var(--muted)]">
                          <Camera className="h-8 w-8" strokeWidth={1} />
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
                        <span>{formatDate(gal.event_date) || "Gallery"}</span>
                        <span>
                          {gal.photo_count} {t.home.photosCount}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-2 text-2xl font-normal group-hover:text-[var(--accent)]">
                        {gal.title}
                      </h3>
                      {gal.subtitle && (
                        <p className="mt-1 line-clamp-1 text-xs text-[var(--muted)]">
                          {gal.subtitle}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Contact Footer */}
      <footer className="border-t border-[var(--border)] py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={`${settings.studio_name_th} — ${settings.studio_name_en}`}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <p className="font-editorial text-2xl font-normal">
                {settings.studio_name_th} — {settings.studio_name_en}
              </p>
            )}
            <p className="mt-2 text-xs text-[var(--muted)]">
              © {new Date().getFullYear()} {settings.studio_name_en}. {t.brand.allRights}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
            {settings.contact_line && (
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
                LINE: {settings.contact_line}
              </span>
            )}
            {settings.contact_ig && (
              <span className="inline-flex items-center gap-1.5">
                <Instagram className="h-3.5 w-3.5 text-[var(--accent)]" />
                {settings.contact_ig}
              </span>
            )}
            {settings.contact_fb && (
              <span className="inline-flex items-center gap-1.5">
                FB: {settings.contact_fb}
              </span>
            )}
            {settings.contact_email && (
              <a
                href={`mailto:${settings.contact_email}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--text)]"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                {settings.contact_email}
              </a>
            )}
            {settings.contact_phone && (
              <a
                href={`tel:${settings.contact_phone}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--text)]"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--accent)]" />
                {settings.contact_phone}
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
