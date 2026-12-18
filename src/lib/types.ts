export type Locale = "th" | "en";
export type ThemeMode = "light" | "dark";

export interface AboutStatItem {
  label: string;
  value: string;
}

export type PackageCategory =
  | "wedding"
  | "prewedding"
  | "ordination"
  | "graduation"
  | "event";

export interface PhotoPackage {
  id: string;
  category: PackageCategory;
  title: string;
  price_label: string;
  duration_label: string;
  description: string;
  features: string[];
  sample_photos: InvitationMediaItem[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface StudioSettings {
  id: number;
  studio_name_th: string;
  studio_name_en: string;
  tagline_th: string;
  tagline_en: string;
  logo_url: string | null;
  hero_image_url: string | null;
  about_name?: string | null;
  about_role?: string | null;
  about_bio?: string | null;
  about_portrait?: InvitationMediaItem | null;
  about_stats?: AboutStatItem[];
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

export type InvitationEventType = "wedding" | "ordination" | "graduation" | "event";
export type InvitationTemplate = "minimal" | "romantic" | "dark";
export type RsvpAttendance = "yes" | "no" | "maybe";

export interface InvitationMediaItem {
  type: "drive" | "url";
  fileId?: string;
  gallerySlug?: string;
  filename?: string;
  url?: string;
}

export type ScheduleIconKey =
  | "auto"
  | "khan-mak"
  | "rings"
  | "bai-sri"
  | "water"
  | "dining"
  | "champagne"
  | "monk"
  | "cake"
  | "camera"
  | "floral";

export interface InvitationScheduleItem {
  time: string;
  title: string;
  detail?: string;
  icon?: ScheduleIconKey;
}

export interface DressCodeColor {
  name: string;
  hex: string;
}

export interface InvitationPublicView {
  id: string;
  slug: string;
  event_type: InvitationEventType;
  template: InvitationTemplate;
  accent_color: string;
  title: string;
  subtitle: string | null;
  hosts_text: string | null;
  greeting_text: string | null;
  event_date: string;
  event_end_time: string | null;
  venue_name: string | null;
  venue_address: string | null;
  google_maps_url: string | null;
  google_maps_embed_url: string | null;
  cover_image: InvitationMediaItem | null;
  gallery_photos: InvitationMediaItem[];
  linked_gallery_slug: string | null;
  schedule_items: InvitationScheduleItem[];
  dress_code_note: string | null;
  dress_code_colors: DressCodeColor[];
  rsvp_enabled: boolean;
  guestbook_enabled: boolean;
  gift_enabled: boolean;
  gift_title: string | null;
  gift_bank_name: string | null;
  gift_account_name: string | null;
  gift_account_number: string | null;
  gift_qr_image: string | null;
  music_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvitationRecord extends InvitationPublicView {
  rsvp_access_key: string;
  rsvp_count?: number;
}

export interface InvitationRsvp {
  id: string;
  invitation_id: string;
  guest_name: string;
  phone: string | null;
  attending: RsvpAttendance;
  guest_count: number;
  note: string | null;
  blessing: string | null;
  created_at: string;
}

export interface PublicGuestbookEntry {
  id: string;
  guest_name: string;
  blessing: string;
  created_at: string;
}
