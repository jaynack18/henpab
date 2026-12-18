"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  Package,
  Settings,
  AlertCircle,
} from "lucide-react";
import {
  AutoLogoutGuard,
  LOGOUT_STORAGE_KEY,
} from "@/components/admin/AutoLogoutGuard";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { AdminSession, StudioSettings } from "@/lib/types";

interface AdminShellProps {
  session: AdminSession;
  settings: StudioSettings;
  driveStatus: {
    connected: boolean;
    accountEmail: string | null;
  };
  idleTimeoutMs?: number;
  children: React.ReactNode;
}

export function AdminShell({
  session,
  settings,
  driveStatus,
  idleTimeoutMs = 30 * 60 * 1000,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    try {
      window.localStorage.setItem(LOGOUT_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    router.push("/admin/login");
    router.refresh();
  };

  const navItems = [
    { href: "/admin", label: "แกลเลอรีทั้งหมด", icon: LayoutGrid },
    { href: "/admin/galleries/new", label: "สร้างแกลเลอรีใหม่", icon: FolderPlus },
    { href: "/admin/invitations", label: "การ์ดเชิญออนไลน์", icon: Mail },
    { href: "/admin/packages", label: "แพ็คเกจถ่ายภาพ", icon: Package },
    { href: "/admin/messages", label: "กล่องข้อความ", icon: Inbox },
    { href: "/admin/settings", label: "ตั้งค่าสตูดิโอ", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-3">
              {settings.logo_url ? (
                <>
                  <img
                    src={settings.logo_url}
                    alt={settings.studio_name_th}
                    className="h-8 w-auto object-contain"
                  />
                  <span className="border-l border-[var(--border)] pl-3 text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                    ADMIN
                  </span>
                </>
              ) : (
                <>
                  <div className="flex h-9 w-9 items-center justify-center border border-[var(--border)] text-[var(--accent)]">
                    <Camera className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium tracking-wide">
                      {settings.studio_name_th}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                      {settings.studio_name_en} · ADMIN
                    </p>
                  </div>
                </>
              )}
            </Link>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-[var(--text)] text-[var(--bg)]"
                      : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--text)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {driveStatus.connected ? (
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-700 dark:text-emerald-300 md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Drive: {driveStatus.accountEmail}</span>
              </span>
            ) : (
              <a
                href="/api/auth/google"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] text-amber-700 dark:text-amber-300"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                <span>เชื่อมต่อ Drive</span>
              </a>
            )}

            <ThemeToggle />

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              <span>หน้าแรก</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title={`Sign out (${session.email})`}
              className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-red-400 hover:text-red-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ออก</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 sm:py-10">{children}</main>

      <AutoLogoutGuard
        initialExp={session.exp}
        absExp={session.absExp}
        idleTimeoutMs={idleTimeoutMs}
      />
    </div>
  );
}
