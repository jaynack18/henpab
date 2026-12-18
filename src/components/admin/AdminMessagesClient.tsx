"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Inbox,
  Mail,
  MailOpen,
  MapPin,
  Phone,
  Trash2,
} from "lucide-react";
import type { ContactMessage } from "@/lib/types";

interface AdminMessagesClientProps {
  initialMessages: ContactMessage[];
}

export function AdminMessagesClient({
  initialMessages,
}: AdminMessagesClientProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  );

  const visibleMessages = useMemo(
    () =>
      filter === "unread" ? messages.filter((m) => !m.is_read) : messages,
    [messages, filter]
  );

  const handleToggleRead = async (msg: ContactMessage) => {
    const nextRead = !msg.is_read;
    const res = await fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, is_read: nextRead }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: nextRead } : m))
      );
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("ยืนยันลบข้อความนี้ถาวร?")) return;
    const res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      router.refresh();
    }
  };

  const formatTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Bangkok",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent)]">
            Contact Inbox
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-light sm:text-4xl">
            กล่องข้อความติดต่อลูกค้า ({messages.length})
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            ข้อความที่ลูกค้าส่งมาจากฟอร์ม Contact บนหน้าแรก (ยังไม่อ่าน {unreadCount} ข้อความ)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`border px-3.5 py-2 text-xs font-medium ${
              filter === "all"
                ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            ทั้งหมด ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`border px-3.5 py-2 text-xs font-medium ${
              filter === "unread"
                ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            ยังไม่อ่าน ({unreadCount})
          </button>
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] py-16 text-center text-sm text-[var(--muted)]">
          <Inbox className="mx-auto mb-3 h-8 w-8 opacity-50" />
          {filter === "unread"
            ? "ไม่มีข้อความที่ยังไม่ได้อ่าน"
            : "ยังไม่มีข้อความติดต่อจากลูกค้า"}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className={`border bg-[var(--surface)] p-6 transition ${
                msg.is_read
                  ? "border-[var(--border)]"
                  : "border-[var(--accent)] shadow-sm"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!msg.is_read && (
                      <span className="border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--accent)]">
                        ใหม่
                      </span>
                    )}
                    <h2 className="text-base font-semibold text-[var(--text)]">
                      {msg.name}
                    </h2>
                    {msg.subject && (
                      <span className="text-xs text-[var(--muted)]">
                        · {msg.subject}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    ส่งเมื่อ {formatTime(msg.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                  >
                    {msg.is_read ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        <span>ทำเครื่องหมายว่ายังไม่อ่าน</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>อ่านแล้ว</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1.5 text-xs text-red-500 hover:border-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>ลบ</span>
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--text)]">
                {msg.message}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(
                    msg.subject ? `Re: ${msg.subject}` : "ตอบกลับจาก HENPAB STUDIO"
                  )}`}
                  className="inline-flex items-center gap-1.5 text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{msg.email}</span>
                </a>
                {msg.phone && (
                  <a
                    href={`tel:${msg.phone}`}
                    className="inline-flex items-center gap-1.5 text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{msg.phone}</span>
                  </a>
                )}
                {msg.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{msg.address}</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
