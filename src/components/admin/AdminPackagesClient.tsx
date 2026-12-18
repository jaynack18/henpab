"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Images,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { InvitationPhotoPickerModal } from "@/components/admin/InvitationPhotoPickerModal";
import {
  DEFAULT_STARTER_PACKAGES,
  PACKAGE_CATEGORIES,
  getStudioMediaUrl,
} from "@/lib/studio-content-defaults";
import type {
  InvitationMediaItem,
  PackageCategory,
  PhotoPackage,
} from "@/lib/types";

interface AdminPackagesClientProps {
  initialPackages: PhotoPackage[];
  supabaseConfigured: boolean;
}

interface PackageDraft {
  category: PackageCategory;
  title: string;
  price_label: string;
  duration_label: string;
  description: string;
  featuresText: string;
  sample_photos: InvitationMediaItem[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

const EMPTY_DRAFT: PackageDraft = {
  category: "wedding",
  title: "",
  price_label: "฿9,900",
  duration_label: "ครึ่งวัน (4–5 ชม.)",
  description: "",
  featuresText:
    "ช่างภาพหลัก 1 ท่าน\nถ่ายไม่จำกัดจำนวนภาพ ปรับแต่งแสงสีครบทุกใบ\nส่งมอบงานผ่านแกลเลอรีออนไลน์",
  sample_photos: [],
  is_featured: false,
  is_published: true,
  sort_order: 0,
};

export function AdminPackagesClient({
  initialPackages,
  supabaseConfigured,
}: AdminPackagesClientProps) {
  const router = useRouter();
  const [packages, setPackages] = useState<PhotoPackage[]>(initialPackages);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<PackageDraft>(EMPTY_DRAFT);
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const openCreate = () => {
    setEditingId("new");
    setDraft({
      ...EMPTY_DRAFT,
      sort_order: packages.length + 1,
    });
    setFeedback(null);
  };

  const openEdit = (pkg: PhotoPackage) => {
    setEditingId(pkg.id);
    setDraft({
      category: pkg.category,
      title: pkg.title,
      price_label: pkg.price_label,
      duration_label: pkg.duration_label,
      description: pkg.description,
      featuresText: (pkg.features || []).join("\n"),
      sample_photos: pkg.sample_photos || [],
      is_featured: pkg.is_featured,
      is_published: pkg.is_published,
      sort_order: pkg.sort_order,
    });
    setFeedback(null);
  };

  const refreshPackages = async () => {
    const res = await fetch("/api/packages");
    const data = await res.json();
    if (res.ok && Array.isArray(data.packages)) {
      setPackages(data.packages);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.price_label.trim()) return;

    setSaving(true);
    setFeedback(null);
    const payload = {
      category: draft.category,
      title: draft.title.trim(),
      price_label: draft.price_label.trim(),
      duration_label: draft.duration_label.trim(),
      description: draft.description.trim(),
      features: draft.featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      sample_photos: draft.sample_photos,
      is_featured: draft.is_featured,
      is_published: draft.is_published,
      sort_order: Number(draft.sort_order) || 0,
    };

    try {
      const isNew = editingId === "new";
      const res = await fetch(
        isNew ? "/api/packages" : `/api/packages/${encodeURIComponent(editingId!)}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "บันทึกแพ็คเกจไม่สำเร็จ",
        });
        return;
      }

      await refreshPackages();
      setEditingId(null);
      setFeedback({
        type: "ok",
        text: isNew ? "สร้างแพ็คเกจใหม่เรียบร้อย" : "อัปเดตแพ็คเกจเรียบร้อย",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "เกิดข้อผิดพลาดในการเชื่อมต่อ" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`ยืนยันลบแพ็คเกจ "${title}" ออกจากระบบ?`)) return;
    const res = await fetch(`/api/packages/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPackages((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) setEditingId(null);
      setFeedback({ type: "ok", text: "ลบแพ็คเกจเรียบร้อยแล้ว" });
      router.refresh();
    }
  };

  const handleTogglePublished = async (pkg: PhotoPackage) => {
    const res = await fetch(`/api/packages/${encodeURIComponent(pkg.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !pkg.is_published }),
    });
    if (res.ok) {
      setPackages((prev) =>
        prev.map((item) =>
          item.id === pkg.id ? { ...item, is_published: !pkg.is_published } : item
        )
      );
      router.refresh();
    }
  };

  const handleSeedStarters = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      for (const starter of DEFAULT_STARTER_PACKAGES) {
        await fetch("/api/packages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category: starter.category,
            title: starter.title,
            price_label: starter.price_label,
            duration_label: starter.duration_label,
            description: starter.description,
            features: starter.features,
            sample_photos: starter.sample_photos,
            is_featured: starter.is_featured,
            is_published: true,
            sort_order: starter.sort_order,
          }),
        });
      }
      await refreshPackages();
      setFeedback({
        type: "ok",
        text: "เพิ่มแพ็คเกจตัวอย่างเริ่มต้น 5 รายการเรียบร้อยแล้ว",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "ไม่สามารถสร้างข้อมูลตัวอย่างได้" });
    } finally {
      setSeeding(false);
    }
  };

  const addCustomPhotoUrl = () => {
    const clean = customPhotoUrl.trim();
    if (!clean) return;
    setDraft((prev) => ({
      ...prev,
      sample_photos: [
        ...prev.sample_photos,
        { type: "url", url: clean, filename: clean.split("/").pop() || "Sample" },
      ],
    }));
    setCustomPhotoUrl("");
  };

  const getCategoryLabel = (cat: PackageCategory) =>
    PACKAGE_CATEGORIES.find((c) => c.value === cat)?.labelTh || cat;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent)]">
            Packages &amp; Rates
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-light sm:text-4xl">
            จัดการแพ็คเกจถ่ายภาพ &amp; เรทราคา
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            เพิ่ม/แก้ไขหมวดหมู่แพ็คเกจ ราคา รายละเอียด และเลือกรูปตัวอย่างจาก Google Drive สำหรับแสดงหน้าแรก
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {packages.length === 0 && supabaseConfigured && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarters}
              className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-medium hover:border-[var(--accent)] disabled:opacity-50"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              <span>โหลดแพ็คเกจตัวอย่างเริ่มต้น</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 bg-[var(--text)] px-4 py-2.5 text-xs font-medium text-[var(--bg)] hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>เพิ่มแพ็คเกจใหม่</span>
          </button>
        </div>
      </div>

      {!supabaseConfigured && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-700 dark:text-amber-300">
          ยังไม่ได้ตั้งค่า Supabase หรือยังไม่ได้รันไฟล์ migration{" "}
          <code>0003_studio_profile_packages_contact.sql</code> — หน้าแรกจะใช้ข้อมูลแพ็คเกจตัวอย่างเริ่มต้นชั่วคราว
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2 border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-500"
          }`}
        >
          {feedback.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Package Editor Form */}
      {editingId !== null && (
        <form
          onSubmit={handleSave}
          className="space-y-5 border border-[var(--accent)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="text-sm font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
              {editingId === "new" ? "สร้างแพ็คเกจใหม่" : "แก้ไขแพ็คเกจ"}
            </h2>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                หมวดหมู่งาน *
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as PackageCategory })
                }
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              >
                {PACKAGE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.labelTh} ({c.labelEn})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ชื่อแพ็คเกจ *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="เช่น Wedding Full Day"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ราคา (Price Label) *
              </label>
              <input
                type="text"
                required
                value={draft.price_label}
                onChange={(e) =>
                  setDraft({ ...draft, price_label: e.target.value })
                }
                placeholder="เช่น ฿14,900 หรือ เริ่มต้น ฿8,900"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--muted)]">
                ระยะเวลาถ่ายทำ
              </label>
              <input
                type="text"
                value={draft.duration_label}
                onChange={(e) =>
                  setDraft({ ...draft, duration_label: e.target.value })
                }
                placeholder="เช่น เต็มวัน (8–10 ชม.)"
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                ลำดับการแสดง (Sort Order)
              </label>
              <input
                type="number"
                min={0}
                value={draft.sort_order}
                onChange={(e) =>
                  setDraft({ ...draft, sort_order: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">
              คำอธิบายแพ็คเกจ
            </label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              placeholder="อธิบายจุดเด่นและลักษณะการถ่ายภาพ..."
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">
              สิ่งที่ลูกค้าได้รับ (1 บรรทัด = 1 ข้อ)
            </label>
            <textarea
              rows={4}
              value={draft.featuresText}
              onChange={(e) =>
                setDraft({ ...draft, featuresText: e.target.value })
              }
              placeholder="ช่างภาพหลัก 1 ท่าน&#10;ถ่ายไม่จำกัดจำนวนภาพ&#10;ส่งงานออนไลน์ภายใน 14 วัน"
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Sample Photos Picker */}
          <div className="space-y-3 border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[var(--text)]">
                  รูปตัวอย่างแกลเลอรีของแพ็คเกจ ({draft.sample_photos.length} ภาพ)
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  เลือกจาก Google Drive ในสตูดิโอ หรือวางลิงก์รูปภาพโดยตรง
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotoPicker(true)}
                className="inline-flex items-center gap-1.5 bg-[var(--text)] px-3.5 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90"
              >
                <Images className="h-3.5 w-3.5" />
                <span>เลือกภาพจากแกลเลอรีทั้งหมด</span>
              </button>
            </div>

            {draft.sample_photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {draft.sample_photos.map((item, idx) => {
                  const thumb = getStudioMediaUrl(item, "thumb");
                  return (
                    <div
                      key={`${item.fileId || item.url}-${idx}`}
                      className="group relative aspect-[4/3] overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                    >
                      {thumb && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={item.filename || "Sample"}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            sample_photos: prev.sample_photos.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        title="นำภาพนี้ออก"
                        className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="url"
                value={customPhotoUrl}
                onChange={(e) => setCustomPhotoUrl(e.target.value)}
                placeholder="หรือวาง URL รูปภาพตัวอย่าง (https://...)"
                className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={addCustomPhotoUrl}
                className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs hover:border-[var(--accent)]"
              >
                เพิ่ม URL
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.is_featured}
                  onChange={(e) =>
                    setDraft({ ...draft, is_featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>ติดป้ายแนะนำ (Popular)</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.is_published}
                  onChange={(e) =>
                    setDraft({ ...draft, is_published: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>เผยแพร่หน้าแรก</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="border border-[var(--border)] px-4 py-2 text-xs hover:border-[var(--accent)]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 bg-[var(--text)] px-5 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>บันทึกแพ็คเกจ</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Existing Packages List */}
      {packages.length === 0 ? (
        <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--muted)]">
          ยังไม่มีแพ็คเกจในฐานข้อมูล กด <strong>&ldquo;โหลดแพ็คเกจตัวอย่างเริ่มต้น&rdquo;</strong> หรือ{" "}
          <strong>&ldquo;เพิ่มแพ็คเกจใหม่&rdquo;</strong> ได้เลยครับ
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-[var(--border)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--accent)]">
                        {getCategoryLabel(pkg.category)}
                      </span>
                      {pkg.is_featured && (
                        <span className="border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                          แนะนำ
                        </span>
                      )}
                      {!pkg.is_published && (
                        <span className="border border-stone-400/40 px-2 py-0.5 text-[10px] text-[var(--muted)]">
                          ซ่อนไว้
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial mt-2 text-2xl font-normal">
                      {pkg.title}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {pkg.price_label}{" "}
                      {pkg.duration_label && (
                        <span className="font-normal text-[var(--muted)]">
                          · {pkg.duration_label}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="text-xs text-[var(--muted)]">
                    #{pkg.sort_order}
                  </span>
                </div>

                {pkg.description && (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                    {pkg.description}
                  </p>
                )}

                <p className="mt-3 text-xs text-[var(--muted)]">
                  รายการที่ได้รับ {pkg.features.length} ข้อ · รูปตัวอย่าง{" "}
                  {pkg.sample_photos.length} ภาพ
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(pkg)}
                  className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                >
                  {pkg.is_published ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>กำลังเผยแพร่</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>ซ่อนอยู่</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1.5 text-xs hover:border-[var(--accent)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg.id, pkg.title)}
                    className="inline-flex items-center gap-1 border border-[var(--border)] px-3 py-1.5 text-xs text-red-500 hover:border-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>ลบ</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showPhotoPicker && (
        <InvitationPhotoPickerModal
          mode="multi"
          selectedItems={draft.sample_photos}
          onConfirm={(items) => {
            setDraft((prev) => ({ ...prev, sample_photos: items }));
            setShowPhotoPicker(false);
          }}
          onClose={() => setShowPhotoPicker(false)}
        />
      )}
    </div>
  );
}
