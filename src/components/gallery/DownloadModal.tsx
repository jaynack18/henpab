"use client";

import React, { useMemo, useRef, useState } from "react";
import { zipSync } from "fflate";
import { CheckCircle2, Download, ExternalLink, Loader2, X } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import type { GalleryPhoto, GallerySet } from "@/lib/types";

interface DownloadModalProps {
  galleryTitle: string;
  gallerySlug: string;
  driveFolderId: string;
  sets: GallerySet[];
  photos: GalleryPhoto[];
  externalDownloadUrl: string | null;
  getPhotoUrl: (photo: GalleryPhoto, variant: "thumb" | "view" | "original") => string;
  onClose: () => void;
}

const PART_SIZE = 100;

export function DownloadModal({
  galleryTitle,
  gallerySlug,
  driveFolderId,
  sets,
  photos,
  externalDownloadUrl,
  getPhotoUrl,
  onClose,
}: DownloadModalProps) {
  const { t } = useLocale();
  const [selectedSetId, setSelectedSetId] = useState<string>("all");
  const [quality, setQuality] = useState<"view" | "original">("view");
  const [selectedPart, setSelectedPart] = useState<number>(0);
  const [status, setStatus] = useState<"idle" | "downloading" | "zipping" | "done" | "error">("idle");
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scopedPhotos = useMemo(() => {
    if (selectedSetId === "all") return photos;
    return photos.filter((p) => p.set_id === selectedSetId);
  }, [photos, selectedSetId]);

  const parts = useMemo(() => {
    const chunks: GalleryPhoto[][] = [];
    for (let i = 0; i < scopedPhotos.length; i += PART_SIZE) {
      chunks.push(scopedPhotos.slice(i, i + PART_SIZE));
    }
    return chunks.length > 0 ? chunks : [[]];
  }, [scopedPhotos]);

  const activePartIndex = Math.min(selectedPart, parts.length - 1);
  const targetPhotos = parts[activePartIndex] || [];

  const selectedSet = useMemo(
    () =>
      selectedSetId === "all"
        ? null
        : sets.find((s) => s.id === selectedSetId) ?? null,
    [sets, selectedSetId]
  );

  const originalDriveUrl = useMemo(() => {
    if (selectedSet?.drive_folder_id) {
      return `https://drive.google.com/drive/folders/${encodeURIComponent(
        selectedSet.drive_folder_id
      )}`;
    }
    if (externalDownloadUrl) return externalDownloadUrl;
    if (driveFolderId) {
      return `https://drive.google.com/drive/folders/${encodeURIComponent(
        driveFolderId
      )}`;
    }
    return null;
  }, [selectedSet, externalDownloadUrl, driveFolderId]);

  const handleStart = async () => {
    if (quality !== "view" || targetPhotos.length === 0) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("downloading");
    setErrorMessage(null);
    setProgress({ current: 0, total: targetPhotos.length });

    try {
      const entries: Record<string, Uint8Array> = {};
      const usedNames = new Map<string, number>();
      let completed = 0;
      let cursor = 0;
      const concurrency = 4;

      const worker = async () => {
        while (cursor < targetPhotos.length) {
          if (controller.signal.aborted) return;
          const idx = cursor++;
          const photo = targetPhotos[idx];
          const url = getPhotoUrl(photo, "view");
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status} for ${photo.filename}`);
          }
          const buf = new Uint8Array(await res.arrayBuffer());

          const setName =
            sets.find((s) => s.id === photo.set_id)?.name.replace(/[/\\:*?"<>|]/g, "_") ||
            "Gallery";
          const basePath = selectedSetId === "all" ? `${setName}/${photo.filename}` : photo.filename;
          const count = usedNames.get(basePath) ?? 0;
          usedNames.set(basePath, count + 1);
          const finalPath =
            count === 0 ? basePath : `${basePath.replace(/(\.[^.]+)$/, `_${count + 1}$1`)}`;

          entries[finalPath] = buf;
          completed++;
          setProgress({ current: completed, total: targetPhotos.length });
        }
      };

      await Promise.all(Array.from({ length: Math.min(concurrency, targetPhotos.length) }, worker));

      if (controller.signal.aborted) {
        setStatus("idle");
        return;
      }

      setStatus("zipping");
      const zipped = zipSync(entries, { level: 0 });
      const arrayBuffer = new ArrayBuffer(zipped.byteLength);
      new Uint8Array(arrayBuffer).set(zipped);
      const blob = new Blob([arrayBuffer], { type: "application/zip" });
      const blobUrl = URL.createObjectURL(blob);

      const partSuffix = parts.length > 1 ? `-part${activePartIndex + 1}` : "";
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${gallerySlug}-web${partSuffix}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      setStatus("done");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        setStatus("idle");
        return;
      }
      setStatus("error");
      setErrorMessage(t.download.error);
    } finally {
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    setStatus("idle");
  };

  const isWorking = status === "downloading" || status === "zipping";
  const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
              {galleryTitle}
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-normal sm:text-3xl">
              {t.download.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              {t.download.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isWorking) handleCancel();
              onClose();
            }}
            className="rounded-full border border-[var(--border)] p-1.5 text-[var(--muted)] transition hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Scope */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[var(--muted)]">
              {t.download.scopeLabel}
            </label>
            <select
              disabled={isWorking}
              value={selectedSetId}
              onChange={(e) => {
                setSelectedSetId(e.target.value);
                setSelectedPart(0);
                setStatus("idle");
              }}
              className="mt-2 w-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="all">
                {t.download.allSets} ({photos.length} {t.gallery.photos})
              </option>
              {sets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name} ({set.photo_count} {t.gallery.photos})
                </option>
              ))}
            </select>
          </div>

          {/* Quality */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[var(--muted)]">
              {t.download.qualityLabel}
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={isWorking}
                onClick={() => {
                  setQuality("view");
                  setStatus("idle");
                  setErrorMessage(null);
                }}
                className={`border px-3.5 py-2.5 text-left text-xs transition ${
                  quality === "view"
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)]"
                }`}
              >
                <span className="block font-medium text-[var(--text)]">Web-size</span>
                <span className="mt-0.5 block opacity-80">{t.download.qualityWeb}</span>
              </button>
              <button
                type="button"
                disabled={isWorking}
                onClick={() => {
                  setQuality("original");
                  setStatus("idle");
                  setErrorMessage(null);
                }}
                className={`border px-3.5 py-2.5 text-left text-xs transition ${
                  quality === "original"
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)]"
                }`}
              >
                <span className="block font-medium text-[var(--text)]">Original</span>
                <span className="mt-0.5 block opacity-80">{t.download.qualityOriginal}</span>
              </button>
            </div>
          </div>

          {quality === "view" ? (
            <>
              {/* Parts when > 100 photos */}
              {parts.length > 1 && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[var(--muted)]">
                    {t.download.partLabel}
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {parts.map((chunk, idx) => {
                      const startNum = idx * PART_SIZE + 1;
                      const endNum = startNum + chunk.length - 1;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isWorking}
                          onClick={() => {
                            setSelectedPart(idx);
                            setStatus("idle");
                          }}
                          className={`border px-3 py-1.5 text-xs transition ${
                            activePartIndex === idx
                              ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                              : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--text)]"
                          }`}
                        >
                          {t.download.partPrefix} {idx + 1} ({startNum}–{endNum})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Progress */}
              {isWorking && (
                <div className="border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                      {status === "zipping"
                        ? t.download.zipping
                        : `${t.download.preparing} ${progress.current} / ${progress.total}`}
                    </span>
                    <span className="text-[var(--muted)]">{pct}%</span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[var(--border)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}

              {status === "done" && (
                <div className="flex items-center gap-2 border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.download.done}</span>
                </div>
              )}

              {status === "error" && errorMessage && (
                <div className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500">
                  {errorMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                {isWorking ? (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="border border-[var(--border)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition hover:border-red-400"
                  >
                    {t.download.cancel}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStart}
                    disabled={targetPhotos.length === 0}
                    className="flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90 disabled:opacity-40"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      {t.download.startDownload} ({targetPhotos.length})
                    </span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="border border-[var(--border)] bg-[var(--bg)] px-4 py-3.5 text-xs leading-relaxed text-[var(--muted)]">
                {t.download.originalDriveNotice}
              </div>

              {originalDriveUrl && (
                <div className="flex items-center justify-end pt-2">
                  <a
                    href={originalDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-[var(--text)] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition hover:opacity-90"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{t.download.openOriginalDrive}</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {externalDownloadUrl && (quality === "view" || externalDownloadUrl !== originalDriveUrl) && (
            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-xs text-[var(--muted)]">{t.download.externalTitle}</p>
              <a
                href={externalDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 border border-[var(--border)] px-4 py-2 text-xs font-medium transition hover:border-[var(--accent)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t.download.externalButton}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
