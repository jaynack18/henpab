/**
 * Extracts a YouTube 11-character video ID from standard watch, youtu.be,
 * music.youtube.com, shorts, or embed URLs. Returns null for non-YouTube URLs.
 */
export function extractYouTubeVideoId(url: string | null | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

    let candidate: string | null = null;
    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch" || parsed.pathname === "/watch/") {
        candidate = parsed.searchParams.get("v");
      } else {
        const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
        candidate = match?.[1] ?? null;
      }
    }

    if (candidate && /^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
      return candidate;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${encodeURIComponent(
    videoId
  )}?enablejsapi=1&playsinline=1&loop=1&playlist=${encodeURIComponent(
    videoId
  )}&controls=0&rel=0`;
}
