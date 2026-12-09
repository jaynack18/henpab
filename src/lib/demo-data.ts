import type { GalleryDetail, GalleryPhoto, GallerySet } from "@/lib/types";

const DEMO_GALLERY_ID = "00000000-0000-4000-8000-00000000demo";

const sets: GallerySet[] = [
  {
    id: "demo-set-morning",
    gallery_id: DEMO_GALLERY_ID,
    drive_folder_id: "demo-folder-morning",
    name: "พิธีเช้า · Morning Ceremony",
    sort_order: 0,
    photo_count: 6,
  },
  {
    id: "demo-set-portrait",
    gallery_id: DEMO_GALLERY_ID,
    drive_folder_id: "demo-folder-portrait",
    name: "พอร์ตเทรต · Editorial Portraits",
    sort_order: 1,
    photo_count: 6,
  },
  {
    id: "demo-set-evening",
    gallery_id: DEMO_GALLERY_ID,
    drive_folder_id: "demo-folder-evening",
    name: "งานเลี้ยงเย็น · Evening Reception",
    sort_order: 2,
    photo_count: 6,
  },
];

function unsplashPhoto(
  index: number,
  setId: string,
  photoId: string,
  width: number,
  height: number,
  filename: string
): GalleryPhoto {
  const base = `https://images.unsplash.com/${photoId}`;
  return {
    id: `demo-photo-${index}`,
    gallery_id: DEMO_GALLERY_ID,
    set_id: setId,
    drive_file_id: `demo-${index}`,
    filename,
    mime_type: "image/jpeg",
    width,
    height,
    file_size: 3_400_000,
    taken_at: "2026-11-14T09:30:00Z",
    sort_order: index,
    thumb_url: `${base}?auto=format&fit=crop&w=900&q=80`,
    view_url: `${base}?auto=format&fit=crop&w=2000&q=88`,
    original_url: `${base}?auto=format&fit=crop&w=2400&q=95`,
  };
}

const photos: GalleryPhoto[] = [
  // Morning Ceremony
  unsplashPhoto(1, "demo-set-morning", "photo-1519741497674-611481863552", 1800, 1200, "HENPAB_001.jpg"),
  unsplashPhoto(2, "demo-set-morning", "photo-1511285560929-80b456fea0bc", 1400, 1850, "HENPAB_002.jpg"),
  unsplashPhoto(3, "demo-set-morning", "photo-1465495976277-4387d4b0b4c6", 1800, 1200, "HENPAB_003.jpg"),
  unsplashPhoto(4, "demo-set-morning", "photo-1522673607200-164d1b6ce486", 1400, 1900, "HENPAB_004.jpg"),
  unsplashPhoto(5, "demo-set-morning", "photo-1520854221256-17451cc331bf", 1800, 1200, "HENPAB_005.jpg"),
  unsplashPhoto(6, "demo-set-morning", "photo-1519225421980-715cb0215aed", 1600, 1200, "HENPAB_006.jpg"),

  // Editorial Portraits
  unsplashPhoto(7, "demo-set-portrait", "photo-1537633552985-df8429e8048b", 1400, 1950, "HENPAB_007.jpg"),
  unsplashPhoto(8, "demo-set-portrait", "photo-1606800052052-a08af7148866", 1800, 1200, "HENPAB_008.jpg"),
  unsplashPhoto(9, "demo-set-portrait", "photo-1583939003579-730e3918a45a", 1400, 1850, "HENPAB_009.jpg"),
  unsplashPhoto(10, "demo-set-portrait", "photo-1529636798458-92182e662485", 1800, 1200, "HENPAB_010.jpg"),
  unsplashPhoto(11, "demo-set-portrait", "photo-1507504031003-b417219a0fde", 1500, 1800, "HENPAB_011.jpg"),
  unsplashPhoto(12, "demo-set-portrait", "photo-1511795409834-ef04bbd61622", 1800, 1200, "HENPAB_012.jpg"),

  // Evening Reception
  unsplashPhoto(13, "demo-set-evening", "photo-1470229722913-7c0e2dbbafd3", 1800, 1200, "HENPAB_013.jpg"),
  unsplashPhoto(14, "demo-set-evening", "photo-1515934751635-c81c6bc9a2d8", 1400, 1900, "HENPAB_014.jpg"),
  unsplashPhoto(15, "demo-set-evening", "photo-1469371670807-013ccf25f16a", 1800, 1200, "HENPAB_015.jpg"),
  unsplashPhoto(16, "demo-set-evening", "photo-1532712938310-34cb3982ef74", 1400, 1850, "HENPAB_016.jpg"),
  unsplashPhoto(17, "demo-set-evening", "photo-1545232979-8bf68ee9b1af", 1800, 1200, "HENPAB_017.jpg"),
  unsplashPhoto(18, "demo-set-evening", "photo-1523438885200-e635ba2c371e", 1600, 1200, "HENPAB_018.jpg"),
];

export const DEMO_GALLERY: GalleryDetail = {
  id: DEMO_GALLERY_ID,
  slug: "demo",
  title: "Ploy & Non — The Glasshouse Wedding",
  subtitle: "Bangkok · 14 November 2026",
  event_date: "2026-11-14",
  drive_folder_id: "demo-root-folder",
  drive_folder_name: "2026-11-14 Ploy & Non",
  cover_photo_file_id: "demo-1",
  cover_focal_x: 50,
  cover_focal_y: 42,
  theme: "light",
  is_public: true,
  allow_download: true,
  has_password: false,
  expires_at: null,
  external_download_url: null,
  photo_count: photos.length,
  last_synced_at: "2026-11-15T10:00:00Z",
  created_at: "2026-11-15T10:00:00Z",
  updated_at: "2026-11-15T10:00:00Z",
  cover_url:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=85",
  sets,
  photos,
};
