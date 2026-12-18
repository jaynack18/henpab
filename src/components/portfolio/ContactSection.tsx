"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Instagram, Link2, Loader2 } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { Locale, StudioSettings } from "@/lib/types";

interface ContactSectionProps {
  settings: StudioSettings;
  locale: Locale;
  prefilledSubject?: string;
}

function toSafeHref(raw: string | null | undefined, platform: "fb" | "ig" | "line"): string | null {
  const val = (raw || "").trim();
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  if (platform === "ig") {
    return `https://instagram.com/${val.replace(/^@/, "")}`;
  }
  if (platform === "fb") {
    return `https://facebook.com/${val.replace(/^@/, "")}`;
  }
  if (val.startsWith("@")) {
    return `https://line.me/R/ti/p/${encodeURIComponent(val)}`;
  }
  return `https://line.me/ti/p/~${encodeURIComponent(val)}`;
}

export function ContactSection({
  settings,
  locale,
  prefilledSubject = "",
}: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [subject, setSubject] = useState(prefilledSubject);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
    }
  }, [prefilledSubject]);

  const fbHref = toSafeHref(settings.contact_fb, "fb");
  const igHref = toSafeHref(settings.contact_ig, "ig");
  const lineHref = toSafeHref(settings.contact_line, "line");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSending(true);
    setResult(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({
          type: "err",
          text:
            data.error ||
            (locale === "th"
              ? "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
              : "Failed to send message. Please try again."),
        });
        return;
      }

      setResult({
        type: "ok",
        text:
          locale === "th"
            ? "ส่งข้อความเรียบร้อยแล้ว! ขอบคุณที่ติดต่อเข้ามา ทีมงานจะติดต่อกลับโดยเร็วที่สุด"
            : "Message sent! Thank you for reaching out — we will get back to you shortly.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setAddress("");
      setSubject("");
      setMessage("");
    } catch {
      setResult({
        type: "err",
        text:
          locale === "th"
            ? "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่"
            : "Network error. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--bg)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="grid items-start gap-12 md:grid-cols-12">
          {/* Left Column: Contact Info & Social Icons (matching attached design) */}
          <ScrollReveal variant="left" className="md:col-span-5">
            <h2 className="text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
              Contact
            </h2>

            <div className="mt-6 space-y-2 text-sm text-[var(--text)] sm:text-base">
              {settings.contact_email && (
                <p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="transition hover:text-[var(--accent)] hover:underline"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}
              {settings.contact_phone && (
                <p>
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="transition hover:text-[var(--accent)] hover:underline"
                  >
                    Tel {settings.contact_phone}
                  </a>
                </p>
              )}
              {settings.contact_line && (
                <p className="text-sm text-[var(--muted)]">
                  LINE: {settings.contact_line}
                </p>
              )}
              {!settings.contact_email && !settings.contact_phone && (
                <p className="text-sm text-[var(--muted)]">
                  {settings.studio_name_th} — {settings.studio_name_en}
                </p>
              )}
            </div>

            {/* Social Icon Row */}
            {(fbHref || igHref || lineHref) && (
              <div className="mt-5 flex items-center gap-4 text-[var(--text)]">
                {fbHref && (
                  <a
                    href={fbHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={settings.contact_fb || "Facebook"}
                    aria-label="Facebook"
                    className="transition hover:text-[var(--accent)]"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                    </svg>
                  </a>
                )}
                {igHref && (
                  <a
                    href={igHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={settings.contact_ig || "Instagram"}
                    aria-label="Instagram"
                    className="transition hover:text-[var(--accent)]"
                  >
                    <Instagram className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </a>
                )}
                {lineHref && (
                  <a
                    href={lineHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`LINE / Link: ${settings.contact_line}`}
                    aria-label="LINE / Link"
                    className="transition hover:text-[var(--accent)]"
                  >
                    <Link2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </a>
                )}
              </div>
            )}
          </ScrollReveal>

          {/* Right Column: Sharp Bordered Form Stack + Centered Overlapping Send Button */}
          <ScrollReveal variant="right" delay={100} className="md:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name *"
                aria-label="Name"
                className="w-full border border-[var(--text)] bg-transparent px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email *"
                aria-label="Email"
                className="w-full border border-[var(--text)] bg-transparent px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                aria-label="Phone"
                className="w-full border border-[var(--text)] bg-transparent px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address"
                aria-label="Address"
                className="w-full border border-[var(--text)] bg-transparent px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                aria-label="Subject"
                className="w-full border border-[var(--text)] bg-transparent px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <div>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Message"
                  aria-label="Message"
                  className="block w-full border border-[var(--text)] bg-transparent px-4 py-3 pb-10 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                />

                {/* Centered solid Send button overlapping the bottom border of Message */}
                <div className="relative z-10 -mt-6 flex justify-center">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-w-[140px] items-center justify-center gap-2 bg-[var(--text)] px-10 py-3 text-sm font-medium text-[var(--bg)] shadow-sm transition hover:opacity-90 disabled:opacity-50"
                  >
                    {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Send</span>
                  </button>
                </div>
              </div>

              {result && (
                <div
                  className={`mt-4 flex items-center gap-2 border px-4 py-3 text-xs sm:text-sm ${
                    result.type === "ok"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-red-500/40 bg-red-500/10 text-red-500"
                  }`}
                >
                  {result.type === "ok" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{result.text}</span>
                </div>
              )}
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
