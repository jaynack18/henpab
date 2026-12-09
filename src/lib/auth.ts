import { cookies } from "next/headers";
import { passwordFingerprint, signToken, verifyToken } from "@/lib/crypto";
import type { AdminSession } from "@/lib/types";

const ADMIN_COOKIE_NAME = "henpab_admin_session";
const OAUTH_STATE_COOKIE_NAME = "henpab_oauth_state";
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const GALLERY_ACCESS_TTL_MS = 24 * 60 * 60 * 1000;

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isAdminEmailAllowed(email: string | undefined | null): boolean {
  if (!email) return false;
  const raw = process.env.ADMIN_EMAILS || "";
  const allowed = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifyToken<AdminSession>(token);
  if (!session) return null;
  if (!isAdminEmailAllowed(session.email)) return null;
  return session;
}

export async function setAdminSessionCookie(input: {
  email: string;
  name: string;
  picture?: string;
}): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken<AdminSession>({
    email: input.email,
    name: input.name,
    picture: input.picture,
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
  });
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(ADMIN_SESSION_TTL_MS / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function setOAuthStateCookie(state: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
}

export async function consumeOAuthStateCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value ?? null;
  cookieStore.delete(OAUTH_STATE_COOKIE_NAME);
  return value;
}

interface GalleryAccessPayload {
  slug: string;
  fp: string;
  exp: number;
}

function galleryAccessCookieName(slug: string): string {
  const safe = slug.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `henpab_gallery_${safe}`;
}

export async function grantGalleryAccessCookie(
  slug: string,
  passwordHash: string
): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken<GalleryAccessPayload>({
    slug,
    fp: passwordFingerprint(passwordHash),
    exp: Date.now() + GALLERY_ACCESS_TTL_MS,
  });
  cookieStore.set(galleryAccessCookieName(slug), token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(GALLERY_ACCESS_TTL_MS / 1000),
  });
}

export async function hasGalleryAccess(
  slug: string,
  passwordHash: string | null | undefined
): Promise<boolean> {
  if (!passwordHash) return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(galleryAccessCookieName(slug))?.value;
  const payload = verifyToken<GalleryAccessPayload>(token);
  if (!payload) return false;
  return payload.slug === slug && payload.fp === passwordFingerprint(passwordHash);
}
