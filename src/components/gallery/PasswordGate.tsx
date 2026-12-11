"use client";

import React, { useState } from "react";
import { Lock, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { StudioSettings, ThemeMode } from "@/lib/types";

interface PasswordGateProps {
  slug: string;
  title: string;
  subtitle: string | null;
  coverUrl: string | null;
  theme: ThemeMode;
  settings: StudioSettings;
}

export function PasswordGate({
  slug,
  title,
  subtitle,
  coverUrl,
  theme,
  settings,
}: PasswordGateProps) {
  const { locale, toggleLocale, t } = useLocale();
  const router = useRouter();
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(theme);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const studioName =
    locale === "th"
      ? `${settings.studio_name_th} · ${settings.studio_name_en}`
      : settings.studio_name_en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/galleries/${encodeURIComponent(slug)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError(t.gate.wrongPassword);
        return;
      }
      router.refresh();
    } catch {
      setError(t.gate.wrongPassword);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-theme={currentTheme}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] px-6 py-16 text-[var(--text)]"
    >
      {coverUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-105 bg-cover bg-center opacity-20 blur-2xl"
          style={{ backgroundImage: `url(${coverUrl})` }}
        />
      )}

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

      <div className="relative z-10 w-full max-w-md border border-[var(--border)] bg-[var(--surface)]/90 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        {settings.logo_url ? (
          <img
            src={settings.logo_url}
            alt={studioName}
            className="mx-auto h-9 w-auto object-contain"
          />
        ) : (
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[var(--muted)]">
            {studioName}
          </p>
        )}

        <div className="mx-auto my-6 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] text-[var(--accent)]">
          <Lock className="h-5 w-5" strokeWidth={1.5} />
        </div>

        <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
        )}

        <div className="my-6 h-px w-full bg-[var(--border)]" />

        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          {t.gate.passwordTitle}
        </p>
        <p className="mt-2 text-sm text-[var(--muted)]">{t.gate.passwordDesc}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.gate.passwordPlaceholder}
            autoFocus
            className="w-full border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-center text-sm tracking-widest text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
          />

          {error && (
            <p className="text-xs font-medium text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !password.trim()}
            className="flex w-full items-center justify-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <span>{t.gate.unlockButton}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
