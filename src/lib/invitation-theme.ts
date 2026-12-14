export interface InvitationPalette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  highlight: string;
  inputBg: string;
  optionBg: string;
  optionText: string;
  isDarkBg: boolean;
}

function normalizeHex(input?: string | null): string {
  const raw = (input || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const r = raw[1];
    const g = raw[2];
    const b = raw[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return "#8c7a5b";
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t
  );
}

function linearChannel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * linearChannel(r) +
    0.7152 * linearChannel(g) +
    0.0722 * linearChannel(b)
  );
}

/**
 * Derive a contrast-safe palette for the invitation page using the selected
 * accent color directly as the primary background color (--bg).
 */
export function deriveInvitationPalette(
  hexColor?: string | null
): InvitationPalette {
  const bg = normalizeHex(hexColor);
  const lum = relativeLuminance(bg);
  const isDarkBg = lum < 0.24;

  const text = isDarkBg ? "#faf8f5" : "#181614";
  const muted = isDarkBg
    ? "rgba(250, 248, 245, 0.76)"
    : "rgba(24, 22, 20, 0.72)";
  const border = isDarkBg
    ? "rgba(250, 248, 245, 0.22)"
    : "rgba(24, 22, 20, 0.16)";
  const surface = isDarkBg
    ? mixHex(bg, "#ffffff", 0.1)
    : mixHex(bg, "#ffffff", 0.55);
  const highlight = isDarkBg
    ? mixHex(bg, "#ffffff", 0.78)
    : mixHex(bg, "#181614", 0.62);
  const inputBg = isDarkBg
    ? "rgba(0, 0, 0, 0.24)"
    : "rgba(255, 255, 255, 0.72)";
  const optionBg = isDarkBg ? "#1c1a17" : "#ffffff";
  const optionText = isDarkBg ? "#faf8f5" : "#181614";

  return {
    bg,
    surface,
    text,
    muted,
    border,
    highlight,
    inputBg,
    optionBg,
    optionText,
    isDarkBg,
  };
}
