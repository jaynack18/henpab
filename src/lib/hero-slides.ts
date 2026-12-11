import type { HeroSlide } from "@/lib/types";

/**
 * Parses `studio_settings.hero_image_url` which may store either:
 * - JSON array of `HeroSlide` objects
 * - A single legacy plain URL string
 * - null / empty
 */
export function parseHeroSlides(raw: string | null | undefined): HeroSlide[] {
  const trimmed = raw?.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        const clean: HeroSlide[] = [];
        for (const item of parsed) {
          if (!item || typeof item !== "object") continue;
          const obj = item as Record<string, unknown>;
          if (obj.type === "drive" && typeof obj.fileId === "string" && obj.fileId.trim()) {
            clean.push({
              type: "drive",
              fileId: obj.fileId.trim(),
              gallerySlug:
                typeof obj.gallerySlug === "string" ? obj.gallerySlug.trim() : undefined,
              filename:
                typeof obj.filename === "string" ? obj.filename.trim() : undefined,
            });
          } else if (obj.type === "url" && typeof obj.url === "string" && obj.url.trim()) {
            clean.push({
              type: "url",
              url: obj.url.trim(),
            });
          }
        }
        return clean;
      }
    } catch {
      // Fallback to treating as single URL
    }
  }

  return [{ type: "url", url: trimmed }];
}

export function serializeHeroSlides(slides: HeroSlide[]): string | null {
  if (!slides || slides.length === 0) return null;
  return JSON.stringify(slides);
}

export function getPublicHeroSlideUrl(slide: HeroSlide): string | null {
  if (slide.type === "url") {
    return slide.url?.trim() || null;
  }
  if (slide.type === "drive" && slide.fileId) {
    return `/api/media/hero/${encodeURIComponent(slide.fileId)}?variant=view`;
  }
  return null;
}
