"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Camera, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { HeroSlideshow, type HeroSlideVisual } from "@/components/portfolio/HeroSlideshow";
import { PackagesSection } from "@/components/portfolio/PackagesSection";
import { useLocale } from "@/components/providers/LocaleProvider";
import {
  ScrollParallax,
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/ui/ScrollReveal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getPublicHeroSlideUrl, parseHeroSlides } from "@/lib/hero-slides";
import {
  DEFAULT_ABOUT_PROFILE,
  getStudioMediaUrl,
} from "@/lib/studio-content-defaults";
import type { GallerySummary, PhotoPackage, StudioSettings } from "@/lib/types";

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";

interface PortfolioViewProps {
  settings: StudioSettings;
  galleries: GallerySummary[];
  packages: PhotoPackage[];
}

export function PortfolioView({ settings, galleries, packages }: PortfolioViewProps) {
  const { locale, toggleLocale, t } = useLocale();
  const [contactSubject, setContactSubject] = useState("");

  const studioPrimary =
    locale === "th" ? settings.studio_name_th : settings.studio_name_en;
  const studioSecondary =
    locale === "th" ? settings.studio_name_en : settings.studio_name_th;
  const tagline = locale === "th" ? settings.tagline_th : settings.tagline_en;

  const heroSlides = useMemo<HeroSlideVisual[]>(() => {
    const configured = parseHeroSlides(settings.hero_image_url)
      .map((slide) => {
        const src = getPublicHeroSlideUrl(slide);
        if (!src) return null;
        return {
          src,
          alt: slide.filename || studioPrimary,
        };
      })
      .filter((item): item is HeroSlideVisual => item !== null);

    if (configured.length > 0) {
      return configured;
    }

    const publicCovers: HeroSlideVisual[] = galleries
      .filter((g) => Boolean(g.cover_photo_file_id))
      .slice(0, 5)
      .map((g) => ({
        src: `/api/media/${encodeURIComponent(g.slug)}/${encodeURIComponent(
          g.cover_photo_file_id!
        )}?variant=view`,
        alt: g.title,
        focalX: g.cover_focal_x,
        focalY: g.cover_focal_y,
      }));

    if (publicCovers.length > 0) {
      return publicCovers;
    }

    return [{ src: DEFAULT_HERO_IMAGE, alt: studioPrimary }];
  }, [settings.hero_image_url, galleries, studioPrimary]);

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

  const aboutPortraitUrl =
    getStudioMediaUrl(settings.about_portrait, "view") ||
    getStudioMediaUrl(DEFAULT_ABOUT_PROFILE.about_portrait, "view");
  const aboutName = settings.about_name || DEFAULT_ABOUT_PROFILE.about_name;
  const aboutRole = settings.about_role || DEFAULT_ABOUT_PROFILE.about_role;
  const aboutBio = settings.about_bio || DEFAULT_ABOUT_PROFILE.about_bio;
  const aboutStats =
    settings.about_stats && settings.about_stats.length > 0
      ? settings.about_stats
      : DEFAULT_ABOUT_PROFILE.about_stats;

  const handleInquirePackage = (packageTitle: string) => {
    setContactSubject(
      locale === "th"
        ? `สนใจแพ็คเกจ: ${packageTitle}`
        : `Package Inquiry: ${packageTitle}`
    );
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <ScrollProgressBar />
      {/* Editorial Top Nav */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 sm:py-5">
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
            <div className="hidden items-center gap-5 md:flex">
              <a
                href="#portfolio"
                className="text-xs uppercase tracking-[0.16em] text-[var(--muted)] transition hover:text-[var(--text)]"
              >
                {locale === "th" ? "ผลงาน" : "Portfolio"}
              </a>
              <a
                href="#about"
                className="text-xs uppercase tracking-[0.16em] text-[var(--muted)] transition hover:text-[var(--text)]"
              >
                {locale === "th" ? "โปรไฟล์ช่างภาพ" : "About"}
              </a>
              <a
                href="#packages"
                className="text-xs uppercase tracking-[0.16em] text-[var(--muted)] transition hover:text-[var(--text)]"
              >
                {locale === "th" ? "แพ็คเกจ" : "Packages"}
              </a>
              <a
                href="#contact"
                className="text-xs uppercase tracking-[0.16em] text-[var(--muted)] transition hover:text-[var(--text)]"
              >
                {locale === "th" ? "ติดต่อ" : "Contact"}
              </a>
            </div>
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

        {/* Mobile Quick Anchor Bar */}
        <div className="flex items-center justify-center gap-5 border-t border-[var(--border)] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] md:hidden">
          <a href="#portfolio" className="hover:text-[var(--text)]">
            {locale === "th" ? "ผลงาน" : "Portfolio"}
          </a>
          <a href="#about" className="hover:text-[var(--text)]">
            {locale === "th" ? "โปรไฟล์ช่างภาพ" : "About"}
          </a>
          <a href="#packages" className="hover:text-[var(--text)]">
            {locale === "th" ? "แพ็คเกจ" : "Packages"}
          </a>
          <a href="#contact" className="hover:text-[var(--text)]">
            {locale === "th" ? "ติดต่อ" : "Contact"}
          </a>
        </div>
      </header>

      {/* Studio Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <ScrollReveal variant="up" className="lg:col-span-7">
            <ScrollParallax speed={12}>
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
                <a
                  href="#portfolio"
                  className="inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90"
                >
                  <span>{t.home.viewPortfolio}</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 border border-[var(--border)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] transition hover:border-[var(--accent)]"
                >
                  <span>{t.home.openAdmin}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </ScrollParallax>
          </ScrollReveal>

          <ScrollReveal variant="zoom" delay={140} className="lg:col-span-5">
            <ScrollParallax speed={-24}>
              <HeroSlideshow
                slides={heroSlides}
                studioNameEn={settings.studio_name_en}
                studioNameTh={settings.studio_name_th}
                fallbackSrc={DEFAULT_HERO_IMAGE}
              />
            </ScrollParallax>
          </ScrollReveal>
        </div>
      </section>

      {/* Public Galleries Showcase */}
      <section id="portfolio" className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <ScrollReveal variant="up">
            <div className="flex items-end justify-between border-b border-[var(--border)] pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--accent)]">
                  Portfolio
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-light sm:text-4xl">
                  {t.home.featuredTitle}
                </h2>
              </div>
            </div>
          </ScrollReveal>

          {galleries.length === 0 ? (
            <ScrollReveal variant="up" delay={100}>
              <div className="mt-12 border border-[var(--border)] bg-[var(--bg)] p-8 sm:p-12">
                <h3 className="font-editorial text-2xl font-normal sm:text-3xl">
                  {t.home.featuredEmptyTitle}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                  {t.home.featuredEmptyDesc}
                </p>
                <div className="mt-6">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
                  >
                    <span>{t.home.openAdmin}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {galleries.map((gal, idx) => {
                const coverSrc = gal.cover_photo_file_id
                  ? `/api/media/${encodeURIComponent(gal.slug)}/${encodeURIComponent(
                    gal.cover_photo_file_id
                  )}?variant=thumb`
                  : null;
                return (
                  <ScrollReveal
                    key={gal.id}
                    variant="up"
                    delay={(idx % 3) * 90}
                    className="h-full"
                  >
                    <Link
                      href={`/g/${gal.slug}`}
                      className="group block h-full border border-[var(--border)] bg-[var(--bg)] transition hover:border-[var(--accent)]"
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
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Photographer About Section */}
      <section
        id="about"
        className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--bg)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Portrait Column */}
            <ScrollReveal variant="left" className="lg:col-span-5">
              <ScrollParallax speed={-26}>
                <div className="border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
                  <div className="aspect-[4/5] overflow-hidden bg-[var(--bg)]">
                    {aboutPortraitUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={aboutPortraitUrl}
                        alt={aboutName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--muted)]">
                        <Camera className="h-10 w-10" strokeWidth={1} />
                      </div>
                    )}
                  </div>
                </div>
              </ScrollParallax>
            </ScrollReveal>

            {/* Bio & Stats Column */}
            <ScrollReveal variant="right" delay={100} className="lg:col-span-7">
              <ScrollParallax speed={10}>
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--accent)]">
                  About Photographer
                </p>
                <h2 className="font-editorial mt-2 text-3xl font-light sm:text-5xl">
                  {aboutName}
                </h2>
                {aboutRole && (
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--muted)] sm:text-sm">
                    {aboutRole}
                  </p>
                )}

                {aboutBio && (
                  <p className="mt-6 whitespace-pre-line text-sm leading-loose text-[var(--muted)] sm:text-base">
                    {aboutBio}
                  </p>
                )}

                {aboutStats.length > 0 && (
                  <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {aboutStats.map((stat, idx) => (
                      <ScrollReveal
                        key={`${stat.label}-${idx}`}
                        variant="up"
                        delay={140 + idx * 70}
                        className="h-full"
                      >
                        <div className="h-full border border-[var(--border)] bg-[var(--surface)] p-4">
                          <p className="font-editorial text-xl font-normal text-[var(--text)] sm:text-2xl">
                            {stat.value}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {stat.label}
                          </p>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#packages"
                    className="inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
                  >
                    <span>{locale === "th" ? "ดูแพ็คเกจ & เรทราคา" : "View Packages"}</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 border border-[var(--border)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] transition hover:border-[var(--accent)]"
                  >
                    <span>{locale === "th" ? "ติดต่อสอบถามคิวงาน" : "Book a Date"}</span>
                  </a>
                </div>
              </ScrollParallax>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Packages, Rates & Sample Galleries */}
      <PackagesSection
        packages={packages}
        locale={locale}
        onInquirePackage={handleInquirePackage}
      />

      {/* Contact Form & Studio Info */}
      <ContactSection
        settings={settings}
        locale={locale}
        prefilledSubject={contactSubject}
      />

      {/* Contact Footer */}
      <footer className="border-t border-[var(--border)] py-12">
        <ScrollReveal variant="fade">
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
        </ScrollReveal>
      </footer>
    </div>
  );
}
