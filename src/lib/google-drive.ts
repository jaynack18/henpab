import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import type { DriveFolderItem } from "@/lib/types";

const GOOGLE_OAUTH_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";
const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3";

export function isGoogleOAuthConfigured(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  return Boolean(
    id &&
      secret &&
      !id.includes("your-google-client-id") &&
      !secret.includes("your-google-client-secret")
  );
}

export function getGoogleRedirectUri(requestOrigin?: string): string {
  if (process.env.GOOGLE_REDIRECT_URI) {
    return process.env.GOOGLE_REDIRECT_URI;
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL || requestOrigin || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/api/auth/callback`;
}

export function buildGoogleAuthUrl(state: string, requestOrigin?: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    redirect_uri: getGoogleRedirectUri(requestOrigin),
    response_type: "code",
    scope: "openid email profile https://www.googleapis.com/auth/drive.readonly",
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `${GOOGLE_OAUTH_AUTH_URL}?${params.toString()}`;
}

export interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

export async function exchangeCodeForTokens(
  code: string,
  requestOrigin?: string
): Promise<GoogleTokenResponse> {
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    redirect_uri: getGoogleRedirectUri(requestOrigin),
    grant_type: "authorization_code",
  });

  const res = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to exchange OAuth code: ${res.status} ${errText}`);
  }
  return (await res.json()) as GoogleTokenResponse;
}

export async function fetchGoogleUserInfo(accessToken: string): Promise<{
  email: string;
  name: string;
  picture?: string;
}> {
  const res = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Google userinfo: ${res.status}`);
  }
  const data = (await res.json()) as {
    email?: string;
    name?: string;
    picture?: string;
  };
  if (!data.email) {
    throw new Error("Google account email not returned");
  }
  return {
    email: data.email,
    name: data.name || data.email,
    picture: data.picture,
  };
}

export async function saveOAuthConnection(input: {
  email: string;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();

  let encryptedRefreshToken = input.refreshToken
    ? encryptSecret(input.refreshToken)
    : undefined;

  if (!encryptedRefreshToken) {
    const { data: existing } = await supabase
      .from("oauth_connections")
      .select("encrypted_refresh_token")
      .eq("id", 1)
      .maybeSingle();
    encryptedRefreshToken = existing?.encrypted_refresh_token;
  }

  if (!encryptedRefreshToken) {
    throw new Error(
      "Google did not return a refresh token. Please revoke app access in Google Account permissions and sign in again."
    );
  }

  const expiresAt = new Date(Date.now() + Math.max(input.expiresIn - 60, 60) * 1000).toISOString();

  const { error } = await supabase.from("oauth_connections").upsert({
    id: 1,
    provider: "google",
    account_email: input.email,
    encrypted_refresh_token: encryptedRefreshToken,
    encrypted_access_token: encryptSecret(input.accessToken),
    token_expires_at: expiresAt,
  });

  if (error) {
    throw new Error(`Failed to save OAuth connection: ${error.message}`);
  }
}

export async function getOAuthConnectionSummary(): Promise<{
  connected: boolean;
  accountEmail: string | null;
  updatedAt: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { connected: false, accountEmail: null, updatedAt: null };
  }
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("oauth_connections")
    .select("account_email, updated_at")
    .eq("id", 1)
    .maybeSingle();

  if (!data) {
    return { connected: false, accountEmail: null, updatedAt: null };
  }
  return {
    connected: true,
    accountEmail: data.account_email,
    updatedAt: data.updated_at,
  };
}

export async function getValidAccessToken(): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("oauth_connections")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    throw new Error("Google Drive is not connected yet. Sign in to /admin to connect.");
  }

  const expiresAtMs = data.token_expires_at ? new Date(data.token_expires_at).getTime() : 0;
  if (data.encrypted_access_token && expiresAtMs - Date.now() > 120_000) {
    return decryptSecret(data.encrypted_access_token);
  }

  const refreshToken = decryptSecret(data.encrypted_refresh_token);
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive token refresh failed: ${res.status} ${errText}`);
  }

  const refreshed = (await res.json()) as GoogleTokenResponse;
  const newExpiresAt = new Date(
    Date.now() + Math.max((refreshed.expires_in || 3600) - 60, 60) * 1000
  ).toISOString();

  await supabase
    .from("oauth_connections")
    .update({
      encrypted_access_token: encryptSecret(refreshed.access_token),
      token_expires_at: newExpiresAt,
    })
    .eq("id", 1);

  return refreshed.access_token;
}

const naturalCollator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function escapeDriveQuery(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export function extractDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const folderMatch = url.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (folderMatch?.[1]) {
      return folderMatch[1];
    }
    const idParam = url.searchParams.get("id");
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
      return idParam;
    }
  } catch {
    const fallbackMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (fallbackMatch?.[1]) {
      return fallbackMatch[1];
    }
  }

  return null;
}

export async function resolveDriveFolder(input: string): Promise<DriveFolderItem> {
  const folderId = extractDriveFolderId(input);
  if (!folderId) {
    throw new Error(
      "รูปแบบลิงก์หรือ Folder ID ของ Google Drive ไม่ถูกต้อง (ตัวอย่าง: https://drive.google.com/drive/folders/...)"
    );
  }

  const token = await getValidAccessToken();
  const res = await fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(folderId)}?fields=id,name,mimeType,trashed,modifiedTime&supportsAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (res.status === 404 || res.status === 403) {
    throw new Error(
      "ไม่พบโฟลเดอร์นี้ หรือบัญชี Google Drive ที่เชื่อมต่อไว้ไม่มีสิทธิ์เข้าถึง"
    );
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ไม่สามารถตรวจสอบโฟลเดอร์ได้ (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    id: string;
    name: string;
    mimeType?: string;
    trashed?: boolean;
    modifiedTime?: string;
  };

  if (data.trashed) {
    throw new Error("โฟลเดอร์นี้อยู่ในถังขยะ (Trash) ของ Google Drive");
  }

  if (data.mimeType !== "application/vnd.google-apps.folder") {
    throw new Error("ลิงก์ที่วางไม่ใช่โฟลเดอร์ Google Drive (กรุณาใช้ลิงก์ของโฟลเดอร์)");
  }

  return {
    id: data.id,
    name: data.name,
    modifiedTime: data.modifiedTime,
  };
}

export async function listDriveFolders(
  parentId = "root",
  search = ""
): Promise<{ folders: DriveFolderItem[]; folderInfo: DriveFolderItem | null }> {
  const token = await getValidAccessToken();

  let folderInfo: DriveFolderItem | null = null;
  if (parentId !== "root" && !search) {
    const infoRes = await fetch(
      `${DRIVE_API_BASE}/files/${encodeURIComponent(parentId)}?fields=id,name,modifiedTime&supportsAllDrives=true`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
    );
    if (infoRes.ok) {
      folderInfo = (await infoRes.json()) as DriveFolderItem;
    }
  }

  const conditions = [
    "mimeType = 'application/vnd.google-apps.folder'",
    "trashed = false",
  ];
  if (search.trim()) {
    conditions.push(`name contains '${escapeDriveQuery(search.trim())}'`);
  } else {
    conditions.push(`'${escapeDriveQuery(parentId)}' in parents`);
  }

  const params = new URLSearchParams({
    q: conditions.join(" and "),
    fields: "files(id,name,modifiedTime)",
    orderBy: "name_natural",
    pageSize: "100",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });

  const res = await fetch(`${DRIVE_API_BASE}/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive API list folders failed: ${res.status} ${errText}`);
  }

  const data = (await res.json()) as { files?: DriveFolderItem[] };
  const folders = (data.files ?? []).sort((a, b) => naturalCollator.compare(a.name, b.name));
  return { folders, folderInfo };
}

interface RawDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  imageMediaMetadata?: {
    width?: number;
    height?: number;
    time?: string;
    rotation?: number;
  };
}

async function listAllDriveImagesInFolder(
  folderId: string,
  token: string
): Promise<RawDriveFile[]> {
  const results: RawDriveFile[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      q: `'${escapeDriveQuery(folderId)}' in parents and mimeType contains 'image/' and trashed = false`,
      fields:
        "nextPageToken,files(id,name,mimeType,size,createdTime,imageMediaMetadata(width,height,time,rotation))",
      pageSize: "500",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const res = await fetch(`${DRIVE_API_BASE}/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Drive API list images failed: ${res.status} ${errText}`);
    }

    const payload = (await res.json()) as {
      files?: RawDriveFile[];
      nextPageToken?: string;
    };
    if (payload.files) {
      results.push(...payload.files);
    }
    pageToken = payload.nextPageToken;
  } while (pageToken);

  return results.sort((a, b) => naturalCollator.compare(a.name, b.name));
}

function normalizeImageDimensions(file: RawDriveFile): { width: number; height: number } {
  const rawW = file.imageMediaMetadata?.width || 1600;
  const rawH = file.imageMediaMetadata?.height || 1067;
  const rotation = file.imageMediaMetadata?.rotation || 0;
  if (rotation === 90 || rotation === 270) {
    return { width: rawH, height: rawW };
  }
  return { width: rawW, height: rawH };
}

function parseExifTakenAt(raw: string | undefined): string | null {
  if (!raw) return null;
  // Drive EXIF time often comes as "YYYY:MM:DD HH:MM:SS"
  const normalized = raw.replace(/^(\d{4}):(\d{2}):(\d{2})\s+/, "$1-$2-$3T");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function syncGalleryFromDrive(galleryId: string): Promise<{
  setCount: number;
  photoCount: number;
}> {
  const supabase = getSupabaseAdmin();
  const { data: gallery, error: galError } = await supabase
    .from("galleries")
    .select("id, drive_folder_id, cover_photo_file_id")
    .eq("id", galleryId)
    .single();

  if (galError || !gallery) {
    throw new Error("Gallery not found");
  }

  const token = await getValidAccessToken();

  // 1. Direct child folders -> gallery sets
  const { folders: subfolders } = await listDriveFolders(gallery.drive_folder_id);

  // 2. Direct images inside the root folder (optional Highlights set)
  const rootImages = await listAllDriveImagesInFolder(gallery.drive_folder_id, token);

  const pendingSets: Array<{
    driveFolderId: string;
    name: string;
    sortOrder: number;
    images: RawDriveFile[];
  }> = [];

  if (rootImages.length > 0) {
    pendingSets.push({
      driveFolderId: gallery.drive_folder_id,
      name: subfolders.length > 0 ? "Highlights" : "Gallery",
      sortOrder: 0,
      images: rootImages,
    });
  }

  for (let i = 0; i < subfolders.length; i++) {
    const sub = subfolders[i];
    const subImages = await listAllDriveImagesInFolder(sub.id, token);
    if (subImages.length > 0) {
      pendingSets.push({
        driveFolderId: sub.id,
        name: sub.name,
        sortOrder: pendingSets.length,
        images: subImages,
      });
    }
  }

  // Clear previous sets (cascade deletes previous gallery_photos) and reinsert cleanly
  const { error: deleteErr } = await supabase
    .from("gallery_sets")
    .delete()
    .eq("gallery_id", galleryId);

  if (deleteErr) {
    throw new Error(`Failed clearing previous gallery sets: ${deleteErr.message}`);
  }

  let totalPhotos = 0;
  let firstLandscapeFileId: string | null = null;
  let firstAnyFileId: string | null = null;
  const allFileIds = new Set<string>();

  for (const setItem of pendingSets) {
    const { data: insertedSet, error: setErr } = await supabase
      .from("gallery_sets")
      .insert({
        gallery_id: galleryId,
        drive_folder_id: setItem.driveFolderId,
        name: setItem.name,
        sort_order: setItem.sortOrder,
        photo_count: setItem.images.length,
      })
      .select("id")
      .single();

    if (setErr || !insertedSet) {
      throw new Error(`Failed inserting set ${setItem.name}: ${setErr?.message}`);
    }

    const photoRows = setItem.images.map((file, idx) => {
      const dims = normalizeImageDimensions(file);
      allFileIds.add(file.id);
      if (!firstAnyFileId) firstAnyFileId = file.id;
      if (!firstLandscapeFileId && dims.width >= dims.height) {
        firstLandscapeFileId = file.id;
      }
      return {
        gallery_id: galleryId,
        set_id: insertedSet.id,
        drive_file_id: file.id,
        filename: file.name,
        mime_type: file.mimeType,
        width: dims.width,
        height: dims.height,
        file_size: file.size ? Number(file.size) : null,
        taken_at: parseExifTakenAt(file.imageMediaMetadata?.time) || file.createdTime || null,
        sort_order: idx,
      };
    });

    // Insert in chunks of 500
    for (let offset = 0; offset < photoRows.length; offset += 500) {
      const chunk = photoRows.slice(offset, offset + 500);
      const { error: photoErr } = await supabase.from("gallery_photos").insert(chunk);
      if (photoErr) {
        throw new Error(`Failed inserting photos for ${setItem.name}: ${photoErr.message}`);
      }
    }

    totalPhotos += setItem.images.length;
  }

  const nextCoverFileId =
    gallery.cover_photo_file_id && allFileIds.has(gallery.cover_photo_file_id)
      ? gallery.cover_photo_file_id
      : firstLandscapeFileId || firstAnyFileId;

  const { error: updateErr } = await supabase
    .from("galleries")
    .update({
      photo_count: totalPhotos,
      cover_photo_file_id: nextCoverFileId,
      last_synced_at: new Date().toISOString(),
    })
    .eq("id", galleryId);

  if (updateErr) {
    throw new Error(`Failed updating gallery stats: ${updateErr.message}`);
  }

  return {
    setCount: pendingSets.length,
    photoCount: totalPhotos,
  };
}

export async function fetchDriveThumbnail(
  fileId: string,
  maxSize: number,
  accessToken: string
): Promise<Response> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const metaRes = await fetch(
      `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?fields=thumbnailLink&supportsAllDrives=true`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (metaRes.ok) {
      const meta = (await metaRes.json()) as { thumbnailLink?: string };
      if (meta.thumbnailLink) {
        const resizedUrl = meta.thumbnailLink.replace(/=s\d+.*$/, `=s${maxSize}`);
        const thumbRes = await fetch(resizedUrl, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });
        if (thumbRes.ok) {
          return thumbRes;
        }
        if (thumbRes.status === 401 || thumbRes.status === 403) {
          const publicThumbRes = await fetch(resizedUrl, {
            cache: "no-store",
          });
          if (publicThumbRes.ok) {
            return publicThumbRes;
          }
        }
      }
    }

    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return new Response("Thumbnail temporarily unavailable", {
    status: 503,
    headers: {
      "Retry-After": "2",
      "Cache-Control": "no-store",
    },
  });
}

export async function fetchDriveOriginalStream(
  fileId: string,
  accessToken: string
): Promise<Response> {
  return fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
}
