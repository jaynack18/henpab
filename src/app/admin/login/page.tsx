import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, Camera } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getAdminSession } from "@/lib/auth";
import { isGoogleOAuthConfigured } from "@/lib/google-drive";
import { getStudioSettings, isSupabaseConfigured } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    "ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET ในไฟล์ .env.local (ดูขั้นตอนใน SETUP.md)",
  unauthorized_email:
    "อีเมล Google นี้ไม่ได้อยู่ในรายชื่อ ADMIN_EMAILS ที่ได้รับอนุญาต",
  invalid_state: "OAuth state ไม่ถูกต้องหรือหมดอายุ กรุณาลองเข้าสู่ระบบใหม่อีกครั้ง",
};

const REASON_MESSAGES: Record<string, string> = {
  idle_timeout:
    "ระบบออกจากระบบอัตโนมัติเนื่องจากไม่มีการใช้งานต่อเนื่อง เพื่อความปลอดภัย กรุณาเข้าสู่ระบบใหม่อีกครั้ง",
  session_expired:
    "เซสชันการเข้าสู่ระบบหมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { error, reason } = await searchParams;
  const settings = await getStudioSettings();
  const googleReady = isGoogleOAuthConfigured();
  const supabaseReady = isSupabaseConfigured();

  const errorMessage = error ? ERROR_MESSAGES[error] || decodeURIComponent(error) : null;
  const reasonMessage = reason ? REASON_MESSAGES[reason] || null : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-8 shadow-xl sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>หน้าแรก</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="mt-8 text-center">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={settings.studio_name_th}
              className="mx-auto h-10 w-auto object-contain"
            />
          ) : (
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--border)] text-[var(--accent)]">
              <Camera className="h-5 w-5" strokeWidth={1.5} />
            </div>
          )}
          <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-[var(--muted)]">
            {settings.studio_name_th} · {settings.studio_name_en}
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            Studio Admin
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            เข้าสู่ระบบด้วยบัญชี Google ที่ได้รับอนุญาต เพื่อเชื่อมต่อ Google Drive และจัดการแกลเลอรีลูกค้า
          </p>
        </div>

        {(!googleReady || !supabaseReady) && (
          <div className="mt-6 border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>ยังตั้งค่า Environment Variables ไม่ครบ</span>
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 opacity-90">
              {!supabaseReady && (
                <li>
                  กรุณาใส่ <code>NEXT_PUBLIC_SUPABASE_URL</code> และ{" "}
                  <code>SUPABASE_SERVICE_ROLE_KEY</code>
                </li>
              )}
              {!googleReady && (
                <li>
                  กรุณาใส่ <code>GOOGLE_CLIENT_ID</code> และ{" "}
                  <code>GOOGLE_CLIENT_SECRET</code>
                </li>
              )}
            </ul>
            <p className="mt-2 opacity-80">ดูวิธีตั้งค่าทีละขั้นได้ที่ไฟล์ SETUP.md</p>
          </div>
        )}

        {reasonMessage && (
          <div className="mt-6 border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
            {reasonMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mt-6 border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="mt-8">
          <a
            href="/api/auth/google"
            className="flex w-full items-center justify-center gap-3 bg-[var(--text)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition hover:opacity-90"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>Sign in with Google</span>
          </a>
        </div>
      </div>
    </div>
  );
}
