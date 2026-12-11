export type Locale = "th" | "en";
export type ThemeMode = "light" | "dark";

export interface StudioSettings {
  id: number;
  studio_name_th: string;
  studio_name_en: string;
  tagline_th: string;
  tagline_en: string;
  logo_url: string | null;
  hero_image_url: string | null;
  contact_line: string | null;
  contact_ig: string | null;
  contact_fb: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  default_locale: Locale;
  default_theme: ThemeMode;
  updated_at?: string;
}

export interface GallerySummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  event_date: string | null;
  drive_folder_id: string;
  drive_folder_name: string;
  cover_photo_file_id: string | null;
  cover_focal_x: number;
  cover_focal_y: number;
  theme: ThemeMode;
  is_public: boolean;
  allow_download: boolean;
  has_password: boolean;
  expires_at: string | null;
  external_download_url: string | null;
  photo_count: number;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GallerySet {
  id: string;
  gallery_id: string;
  drive_folder_id: string;
  name: string;
  sort_order: number;
  photo_count: number;
}

export interface GalleryPhoto {
  id: string;
  gallery_id: string;
  set_id: string;
  drive_file_id: string;
  filename: string;
  mime_type: string;
  width: number;
  height: number;
  file_size: number | null;
  taken_at: string | null;
  sort_order: number;
  /** Optional direct URLs (used for /demo static sample photos) */
  thumb_url?: string;
  view_url?: string;
  original_url?: string;
}

export interface GalleryDetail extends GallerySummary {
  sets: GallerySet[];
  photos: GalleryPhoto[];
  cover_url?: string;
}

export interface AdminSession {
  email: string;
  name: string;
  picture?: string;
  iat?: number;
  absExp?: number;
  exp: number;
}

export interface DriveFolderItem {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface HeroSlide {
  type: "drive" | "url";
  fileId?: string;
  gallerySlug?: string;
  filename?: string;
  url?: string;
}

export interface AdminPhotoItem {
  id: string;
  drive_file_id: string;
  filename: string;
  gallery_id: string;
  gallery_slug: string;
  gallery_title: string;
  width: number;
  height: number;
}
