"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Pause,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import type { GalleryPhoto } from "@/lib/types";

interface LightboxProps {
  photos: GalleryPhoto[];
  currentIndex: number;
  allowDownload: boolean;
  getPhotoUrl: (photo: GalleryPhoto, variant: "thumb" | "view" | "original") => string;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function Lightbox({
  photos,
  currentIndex,
  allowDownload,
  getPhotoUrl,
  onClose,
  onChangeIndex,
}: LightboxProps) {
  const { t } = useLocale();
  const [zoomed, setZoomed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const photo = photos[currentIndex];
  const total = photos.length;

  const goPrev = useCallback(() => {
    setZoomed(false);
    setShowDownloadMenu(false);
    onChangeIndex((currentIndex - 1 + total) % total);
  }, [currentIndex, total, onChangeIndex]);

  const goNext = useCallback(() => {
    setZoomed(false);
    setShowDownloadMenu(false);
    onChangeIndex((currentIndex + 1) % total);
  }, [currentIndex, total, onChangeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [goPrev, goNext, onClose]);

  useEffect(() => {
    if (!playing || total <= 1) return;
    const timer = window.setInterval(() => {
      onChangeIndex((currentIndex + 1) % total);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [playing, currentIndex, total, onChangeIndex]);

  if (!photo) return null;

  const triggerDownload = (variant: "view" | "original") => {
    const url = getPhotoUrl(photo, variant);
    const link = document.createElement("a");
    link.href = url;
    if (variant === "view") {
      link.download = photo.filename;
    }
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowDownloadMenu(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white select-none"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || zoomed) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = endX - touchStartX.current;
        if (Math.abs(diff) > 50) {
          if (diff > 0) goPrev();
          else goNext();
        }
        touchStartX.current = null;
      }}
    >
      {/* Slideshow thin progress indicator */}
      {playing && (
        <div className="absolute left-0 right-0 top-0 z-50 h-0.5 bg-white/15">
          <div
            key={currentIndex}
            className="h-full bg-[var(--accent)] animate-[slideshowBar_4s_linear_forwards]"
          />
        </div>
      )}

      {/* Top Toolbar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-white/75">
          <span>
            {currentIndex + 1} / {total}
          </span>
          <span className="hidden truncate max-w-[260px] text-white/45 sm:inline">
            {photo.filename}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            title={playing ? t.gallery.stopSlideshow : t.gallery.slideshow}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs tracking-wider text-white/90 transition hover:bg-white/15"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">
              {playing ? t.gallery.stopSlideshow : t.gallery.slideshow}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? t.gallery.zoomOut : t.gallery.zoomIn}
            className="rounded-full border border-white/15 bg-white/5 p-2 text-white/90 transition hover:bg-white/15"
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>

          {allowDownload && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDownloadMenu((v) => !v)}
                title={t.gallery.downloadSingle}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs tracking-wider text-white transition hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.gallery.downloadSingle}</span>
              </button>

              {showDownloadMenu && (
                <div className="absolute right-0 mt-2 w-60 border border-white/15 bg-[#171715] p-1.5 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => triggerDownload("view")}
                    className="block w-full px-3 py-2 text-left text-xs text-white/90 transition hover:bg-white/10"
                  >
                    {t.download.singleWeb}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDownload("original")}
                    className="block w-full px-3 py-2 text-left text-xs text-white/90 transition hover:bg-white/10"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span>{t.download.singleOriginal}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            title={t.gallery.close}
            className="rounded-full border border-white/15 bg-white/5 p-2 text-white/90 transition hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Image Area */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto px-4 pb-6 sm:px-16"
        onClick={(e) => {
          if (e.target === e.currentTarget && !zoomed) {
            onClose();
          }
        }}
      >
        <img
          src={getPhotoUrl(photo, "view")}
          alt={photo.filename}
          onClick={() => setZoomed((z) => !z)}
          className={`transition-transform duration-300 ease-out ${
            zoomed
              ? "max-h-none max-w-none scale-150 cursor-zoom-out"
              : "max-h-[84vh] max-w-full cursor-zoom-in object-contain"
          }`}
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label={t.gallery.previous}
              className="fixed left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/50 p-2.5 text-white/85 backdrop-blur-md transition hover:bg-white/20 sm:left-5 sm:p-3"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label={t.gallery.next}
              className="fixed right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/50 p-2.5 text-white/85 backdrop-blur-md transition hover:bg-white/20 sm:right-5 sm:p-3"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      <style jsx global>{`
        @keyframes slideshowBar {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
