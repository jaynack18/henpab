"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { ThemeMode } from "@/lib/types";

interface ThemeToggleProps {
  value?: ThemeMode;
  onToggle?: () => void;
  variant?: "default" | "overlay";
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  value,
  onToggle,
  variant = "default",
  showLabel = false,
  className = "",
}: ThemeToggleProps) {
  const { theme: globalTheme, toggleTheme: toggleGlobal } = useTheme();
  const { t } = useLocale();

  const currentTheme = value ?? globalTheme;
  const handleClick = onToggle ?? toggleGlobal;

  const isLight = currentTheme === "light";
  const label = isLight ? t.gallery.themeDark : t.gallery.themeLight;

  const baseClass =
    variant === "overlay"
      ? "inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 text-white/90 backdrop-blur-md transition hover:bg-white/20"
      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--muted)] backdrop-blur-md transition hover:border-[var(--accent)] hover:text-[var(--text)]";

  const paddingClass = showLabel ? "px-3 py-1.5 text-xs" : "p-2";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={`${baseClass} ${paddingClass} ${className}`.trim()}
    >
      {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      {showLabel && <span className="hidden md:inline">{label}</span>}
    </button>
  );
}
