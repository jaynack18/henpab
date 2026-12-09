"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw, Save } from "lucide-react";
import type { Locale, StudioSettings, ThemeMode } from "@/lib/types";

interface SettingsFormProps {
  initialSettings: StudioSettings;
  driveStatus: {
    connected: boolean;
    accountEmail: string | null;
    updatedAt: string | null;
  };
}

export function SettingsForm({ initialSettings, driveStatus }: SettingsFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    studio_name_th: initialSettings.studio_name_th,
    studio_name_en: initialSettings.studio_name_en,
    tagline_th: initialSettings.tagline_th,
    tagline_en: initialSettings.tagline_en,
    logo_url: initialSettings.logo_url ?? "",
    hero_image_url: initialSettings.hero_image_url ?? "",
    contact_line: initialSettings.contact_line ?? "",
    contact_ig: initialSettings.contact_ig ?? "",
    contact_fb: initialSettings.contact_fb ?? "",
    contact_email: initialSettings.contact_email ?? "",
    contact_phone: initialSettings.contact_phone ?? "",
    default_locale: initialSettings.default_locale as Locale,
    default_theme: initialSettings.default_theme as ThemeMode,
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "บันทึกการตั้งค่าไม่สำเร็จ" });
        return;
      }
      setFeedback({ type: "ok", text: "บันทึกการตั้งค่าสตูดิโอเรียบร้อยแล้ว" });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-normal">ตั้งค่าสตูดิโอ &amp; Google Drive</h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          จัดการชื่อแบรนด์ ช่องทางติดต่อ และสถานะการเชื่อมต่อ Google Drive
        </p>
      </div>

      {/* Drive Connection Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border)] bg-[var(--surface)] p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
            Google Drive OAuth 2.0
          </p>
          {driveStatus.connected ? (
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>เชื่อมต่อกับบัญชี: {driveStatus.accountEmail}</span>
            </p>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">ยังไม่ได้เชื่อมต่อบัญชี Google Drive</p>
          )}
        </div>
        <a
          href="/api/auth/google"
          className="inline-flex items-center gap-2 border border-[var(--border)] px-4 py-2 text-xs font-medium hover:border-[var(--accent)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{driveStatus.connected ? "เปลี่ยน / เชื่อมต่อ Google Drive ใหม่" : "เชื่อมต่อ Google Drive"}</span>
        </a>
      </div>

      {feedback && (
        <div
          className={`border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-500"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ชื่อสตูดิโอ (ไทย) *</label>
            <input
              type="text"
              required
              value={form.studio_name_th}
              onChange={(e) => setForm({ ...form, studio_name_th: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Studio Name (EN) *</label>
            <input
              type="text"
              required
              value={form.studio_name_en}
              onChange={(e) => setForm({ ...form, studio_name_en: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">คำโปรย (ไทย)</label>
            <input
              type="text"
              value={form.tagline_th}
              onChange={(e) => setForm({ ...form, tagline_th: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Tagline (EN)</label>
            <input
              type="text"
              value={form.tagline_en}
              onChange={(e) => setForm({ ...form, tagline_en: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Logo URL (ไม่บังคับ)</label>
            <input
              type="text"
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              placeholder="/logo.png หรือ https://..."
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Hero Cover URL หน้าแรก</label>
            <input
              type="text"
              value={form.hero_image_url}
              onChange={(e) => setForm({ ...form, hero_image_url: e.target.value })}
              placeholder="เว้นว่างเพื่อใช้ภาพปกแกลเลอรี Public ล่าสุด หรือใส่ URL ภาพ"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">LINE ID / URL</label>
            <input
              type="text"
              value={form.contact_line}
              onChange={(e) => setForm({ ...form, contact_line: e.target.value })}
              placeholder="@henpabstudio"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Instagram</label>
            <input
              type="text"
              value={form.contact_ig}
              onChange={(e) => setForm({ ...form, contact_ig: e.target.value })}
              placeholder="@henpab.studio"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Facebook Page</label>
            <input
              type="text"
              value={form.contact_fb}
              onChange={(e) => setForm({ ...form, contact_fb: e.target.value })}
              placeholder="HENPAB STUDIO"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">Email</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">เบอร์โทร / Phone</label>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ภาษาเริ่มต้น</label>
            <select
              value={form.default_locale}
              onChange={(e) => setForm({ ...form, default_locale: e.target.value as Locale })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="th">ไทย (TH)</option>
              <option value="en">English (EN)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">ธีมเริ่มต้นหน้าแรก</label>
            <select
              value={form.default_theme}
              onChange={(e) => setForm({ ...form, default_theme: e.target.value as ThemeMode })}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="light">Light Editorial</option>
              <option value="dark">Dark Cinema</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>บันทึกการตั้งค่า</span>
          </button>
        </div>
      </form>
    </div>
  );
}
