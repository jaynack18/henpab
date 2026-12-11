"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, LogOut, ShieldCheck } from "lucide-react";

const ACTIVITY_STORAGE_KEY = "henpab_admin_activity";
export const LOGOUT_STORAGE_KEY = "henpab_admin_logout";

interface AutoLogoutGuardProps {
  initialExp: number;
  absExp?: number;
  idleTimeoutMs: number;
}

export function AutoLogoutGuard({
  initialExp,
  absExp,
  idleTimeoutMs,
}: AutoLogoutGuardProps) {
  const router = useRouter();
  const warningWindowMs = Math.min(60_000, Math.floor(idleTimeoutMs / 3));
  const keepaliveThrottleMs = Math.min(180_000, Math.max(20_000, Math.floor(idleTimeoutMs / 4)));

  const lastActivityRef = useRef<number>(Date.now());
  const lastActivityWriteRef = useRef<number>(0);
  const lastServerPingRef = useRef<number>(Date.now());
  const serverExpRef = useRef<number>(initialExp);
  const serverAbsExpRef = useRef<number | undefined>(absExp);
  const loggingOutRef = useRef<boolean>(false);

  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [extending, setExtending] = useState(false);

  const performAutoLogout = useCallback(
    async (reason: "idle_timeout" | "session_expired" = "idle_timeout") => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch {
        // Ignore network failures during forced logout
      }
      try {
        window.localStorage.setItem(LOGOUT_STORAGE_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
      router.replace(`/admin/login?reason=${reason}`);
      router.refresh();
    },
    [router]
  );

  const pingKeepalive = useCallback(async (): Promise<boolean> => {
    lastServerPingRef.current = Date.now();
    try {
      const res = await fetch("/api/auth/keepalive", { method: "POST" });
      if (res.status === 401) {
        await performAutoLogout("session_expired");
        return false;
      }
      if (res.ok) {
        const data = (await res.json()) as { exp?: number; absExp?: number };
        if (typeof data.exp === "number") serverExpRef.current = data.exp;
        if (typeof data.absExp === "number") serverAbsExpRef.current = data.absExp;
      }
      return res.ok;
    } catch {
      return false;
    }
  }, [performAutoLogout]);

  const handleStaySignedIn = async () => {
    setExtending(true);
    const now = Date.now();
    lastActivityRef.current = now;
    try {
      window.localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
    } catch {
      // Ignore storage errors
    }
    const ok = await pingKeepalive();
    setExtending(false);
    if (ok) {
      setSecondsLeft(null);
    }
  };

  useEffect(() => {
    const recordActivity = () => {
      if (loggingOutRef.current) return;
      // While the warning modal is visible, require clicking "ใช้งานต่อ" explicitly
      if (secondsLeft !== null) return;

      const now = Date.now();
      if (now - lastActivityWriteRef.current < 5_000) return;

      lastActivityWriteRef.current = now;
      lastActivityRef.current = now;
      try {
        window.localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      } catch {
        // Ignore storage errors
      }

      if (now - lastServerPingRef.current >= keepaliveThrottleMs) {
        void pingKeepalive();
      }
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "pointerdown",
    ];
    for (const ev of events) {
      window.addEventListener(ev, recordActivity, { passive: true });
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === LOGOUT_STORAGE_KEY && e.newValue) {
        if (!loggingOutRef.current) {
          loggingOutRef.current = true;
          router.replace("/admin/login?reason=idle_timeout");
          router.refresh();
        }
      } else if (e.key === ACTIVITY_STORAGE_KEY && e.newValue) {
        const ts = Number(e.newValue);
        if (Number.isFinite(ts) && ts > lastActivityRef.current) {
          lastActivityRef.current = ts;
          setSecondsLeft(null);
        }
      }
    };
    window.addEventListener("storage", onStorage);

    const checkTimeout = () => {
      if (loggingOutRef.current) return;
      const now = Date.now();

      const idleDeadline = lastActivityRef.current + idleTimeoutMs;
      const absDeadline = serverAbsExpRef.current ?? Number.POSITIVE_INFINITY;
      const effectiveDeadline = Math.min(idleDeadline, absDeadline);
      const remainingMs = effectiveDeadline - now;

      if (remainingMs <= 0) {
        const reason =
          absDeadline <= idleDeadline ? "session_expired" : "idle_timeout";
        void performAutoLogout(reason);
        return;
      }

      if (remainingMs <= warningWindowMs) {
        setSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
      } else if (secondsLeft !== null) {
        setSecondsLeft(null);
      }

      // If server cookie is nearing expiry due to another reason, refresh quietly while active
      if (
        serverExpRef.current - now < 60_000 &&
        idleDeadline - now > warningWindowMs &&
        now - lastServerPingRef.current >= 15_000
      ) {
        void pingKeepalive();
      }
    };

    const intervalId = window.setInterval(checkTimeout, 1000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkTimeout();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("storage", onStorage);
      for (const ev of events) {
        window.removeEventListener(ev, recordActivity);
      }
    };
  }, [
    idleTimeoutMs,
    keepaliveThrottleMs,
    performAutoLogout,
    pingKeepalive,
    router,
    secondsLeft,
    warningWindowMs,
  ]);

  if (secondsLeft === null) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300">
          <Clock className="h-5 w-5" />
        </div>

        <h2 className="font-editorial mt-4 text-center text-2xl font-normal">
          เซสชันกำลังจะหมดอายุอัตโนมัติ
        </h2>
        <p className="mt-2 text-center text-xs leading-relaxed text-[var(--muted)]">
          เพื่อความปลอดภัย เนื่องจากไม่มีการใช้งานต่อเนื่อง ระบบจะออกจากระบบอัตโนมัติใน{" "}
          <span className="font-semibold text-[var(--text)]">{secondsLeft} วินาที</span>
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={extending}
            onClick={handleStaySignedIn}
            className="inline-flex items-center justify-center gap-2 bg-[var(--text)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{extending ? "กำลังต่อเวลา..." : "ใช้งานต่อ"}</span>
          </button>

          <button
            type="button"
            onClick={() => performAutoLogout("idle_timeout")}
            className="inline-flex items-center justify-center gap-2 border border-[var(--border)] px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[var(--muted)] transition hover:border-red-400 hover:text-red-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบทันที</span>
          </button>
        </div>
      </div>
    </div>
  );
}
