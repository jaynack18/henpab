"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, ArrowLeft } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { StudioSettings, ThemeMode } from "@/lib/types";

export function ExpiredGate({
  title,
  theme,
  settings,
}: {
  title: string;
  theme: ThemeMode;
  settings: StudioSettings;
}) {
  const { locale, toggleLocale, t } = useLocale();
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(theme);
  const studioName =
    locale === "th"
      ? `${settings.studio_name_th} · ${settings.studio_name_en}`
      : settings.studio_name_en;

  return (
    <div
      data-theme={currentTheme}
      className="relative flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-16 text-[var(--text)]"
    >
      <div className="absolute right-6 top-6 z-20 flex items-center gap-2">
        <ThemeToggle
          value={currentTheme}
          onToggle={() =>
            setCurrentTheme((prev) => (prev === "light" ? "dark" : "light"))
          }
        />
        <button
          type="button"
          onClick={toggleLocale}
          className="rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-1.5 text-xs font-medium tracking-wider backdrop-blur-md transition hover:border-[var(--accent)]"
        >
          {locale === "th" ? "EN" : "TH"}
        </button>
      </div>
      <div className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-10 text-center shadow-lg">
        {settings.logo_url ? (
          <img
            src={settings.logo_url}
            alt={studioName}
            className="mx-auto h-9 w-auto object-contain"
          />
        ) : (
          <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--muted)]">
            {studioName}
          </p>
        )}
        <div className="mx-auto my-6 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] text-[var(--accent)]">
          <Clock className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <h1 className="font-editorial text-3xl font-normal">{title}</h1>
        <p className="mt-4 text-sm font-medium uppercase tracking-[0.15em] text-[var(--accent)]">
          {t.gate.expiredTitle}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          {t.gate.expiredDesc}
        </p>

        {(settings.contact_line || settings.contact_email || settings.contact_phone) && (
          <div className="mt-6 space-y-1 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
            {settings.contact_line && <p>LINE: {settings.contact_line}</p>}
            {settings.contact_email && <p>Email: {settings.contact_email}</p>}
            {settings.contact_phone && <p>Tel: {settings.contact_phone}</p>}
          </div>
        )}

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 border border-[var(--border)] px-5 py-2.5 text-xs uppercase tracking-[0.2em] transition hover:border-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.gate.backHome}</span>
        </Link>
      </div>
    </div>
  );
}
