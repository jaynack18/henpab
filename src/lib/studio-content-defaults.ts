import type {
  AboutStatItem,
  InvitationMediaItem,
  PackageCategory,
  PhotoPackage,
} from "@/lib/types";

export const PACKAGE_CATEGORIES: Array<{
  value: PackageCategory;
  labelTh: string;
  labelEn: string;
}> = [
  { value: "wedding", labelTh: "งานแต่งงาน", labelEn: "Wedding" },
  { value: "prewedding", labelTh: "พรีเวดดิ้ง", labelEn: "Pre-Wedding" },
  { value: "ordination", labelTh: "งานบวช", labelEn: "Ordination" },
  { value: "graduation", labelTh: "รับปริญญา", labelEn: "Graduation" },
  { value: "event", labelTh: "อีเวนต์ / อื่น ๆ", labelEn: "Event & Party" },
];

export const DEFAULT_ABOUT_PORTRAIT: InvitationMediaItem = {
  type: "url",
  url: "https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=85",
  filename: "Photographer Portrait",
};

export const DEFAULT_ABOUT_STATS: AboutStatItem[] = [
  { label: "ประสบการณ์ถ่ายภาพ", value: "7+ ปี" },
  { label: "งานที่ดูแลแล้ว", value: "300+ งาน" },
  { label: "อุปกรณ์หลัก", value: "Full-Frame MirrorLess" },
  { label: "ส่งงานออนไลน์", value: "7–14 วัน" },
];

export const DEFAULT_ABOUT_PROFILE = {
  about_name: "ช่างภาพประจำ เห็นภาพสตูดิโอ",
  about_role: "Lead Photographer & Visual Storyteller",
  about_bio:
    "เราเชื่อว่าภาพถ่ายที่ดีไม่ได้บันทึกแค่ความสวยงามของเหตุการณ์ แต่เก็บอารมณ์ ความอบอุ่น และความหมายของช่วงเวลานั้นไว้ให้ย้อนกลับมาสัมผัสได้เสมอ ไม่ว่าจะเป็นวันวิวาห์ พรีเวดดิ้ง งานอุปสมบท หรืองานสำคัญของครอบครัว",
  about_portrait: DEFAULT_ABOUT_PORTRAIT,
  about_stats: DEFAULT_ABOUT_STATS,
};

export const DEFAULT_STARTER_PACKAGES: PhotoPackage[] = [
  {
    id: "starter-wedding",
    category: "wedding",
    title: "Wedding Ceremony & Reception",
    price_label: "฿14,900",
    duration_label: "เต็มวัน (8–10 ชม.)",
    description:
      "ถ่ายทอดทุกช่วงเวลาสำคัญตั้งแต่งานเช้าพิธีไทย/จีน จนถึงงานฉลองมงคลสมรส ด้วยโทนสีนุ่มนวลเป็นธรรมชาติ",
    features: [
      "ช่างภาพหลัก 1 ท่าน + ผู้ช่วยจัดแสง",
      "ถ่ายไม่จำกัดจำนวนภาพ ปรับแต่งโทนสีทุกใบ",
      "ส่งมอบงานผ่านแกลเลอรีออนไลน์ & Google Drive ภายใน 14 วัน",
      "ส่งภาพไฮไลต์ภายใน 24–48 ชม.",
    ],
    sample_photos: [
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
        filename: "Wedding Moment 1",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
        filename: "Wedding Moment 2",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
        filename: "Wedding Moment 3",
      },
    ],
    is_featured: true,
    is_published: true,
    sort_order: 1,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "starter-prewedding",
    category: "prewedding",
    title: "Pre-Wedding Editorial",
    price_label: "฿8,900",
    duration_label: "ครึ่งวัน (4–5 ชม.)",
    description:
      "ถ่ายภาพพรีเวดดิ้งในสไตล์เรียบหรู เป็นธรรมชาติ สะท้อนตัวตนของคู่รัก ทั้งแบบ Outdoor และ Indoor Studio",
    features: [
      "ช่วยวางแผนโลเคชั่นและมูดโทนชุดก่อนวันถ่าย",
      "ปรับแต่งสีและรีทัชผิวละเอียด 40 ภาพ + ส่งไฟล์ปรับสีทั้งหมด",
      "แกลเลอรีออนไลน์ส่วนตัวสำหรับดาวน์โหลดความละเอียดสูง",
    ],
    sample_photos: [
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80",
        filename: "Pre-wedding 1",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80",
        filename: "Pre-wedding 2",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
        filename: "Pre-wedding 3",
      },
    ],
    is_featured: false,
    is_published: true,
    sort_order: 2,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "starter-ordination",
    category: "ordination",
    title: "พิธีอุปสมบท (งานบวช)",
    price_label: "฿5,900",
    duration_label: "ครึ่งวันเช้า (4–5 ชม.)",
    description:
      "บันทึกภาพความทรงจำอันทรงคุณค่าในวันสำคัญของครอบครัว ตั้งแต่พิธีปลงผม แห่นาค จนถึงพิธีในพระอุโบสถและฉลองพระใหม่",
    features: [
      "ช่างภาพ 1 ท่าน เก็บภาพครบทุกช่วงพิธี",
      "ถ่ายไม่จำกัดจำนวนภาพ ปรับแต่งแสงสีครบทุกใบ",
      "ส่งมอบผ่านลิงก์ออนไลน์ภายใน 7–10 วัน",
    ],
    sample_photos: [
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=1200&q=80",
        filename: "Ordination 1",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
        filename: "Ordination 2",
      },
    ],
    is_featured: false,
    is_published: true,
    sort_order: 3,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "starter-graduation",
    category: "graduation",
    title: "Graduation & Portrait",
    price_label: "฿3,500",
    duration_label: "ครึ่งวัน (3–4 ชม.)",
    description:
      "ถ่ายภาพนอกรอบหรือวันจริง ทั้งเดี่ยว คู่ และกลุ่มเพื่อน บรรยากาศเป็นกันเอง แนะนำท่าโพสอย่างเป็นธรรมชาติ",
    features: [
      "ไม่จำกัดจำนวนช็อต ปรับโทนสีครบทุกใบ",
      "ส่งภาพตัวอย่างพร้อมลงโซเชียลภายใน 48 ชม.",
      "ส่งไฟล์ต้นฉบับทั้งหมดผ่านแกลเลอรีออนไลน์",
    ],
    sample_photos: [
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
        filename: "Graduation 1",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
        filename: "Graduation 2",
      },
    ],
    is_featured: false,
    is_published: true,
    sort_order: 4,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "starter-event",
    category: "event",
    title: "Private Event & Party",
    price_label: "฿6,500",
    duration_label: "4 ชม.",
    description:
      "เก็บภาพบรรยากาศงานเลี้ยงสังสรรค์ งานวันเกิด งานเปิดร้าน หรืออีเวนต์ส่วนตัว ครบทั้งภาพแคนดิดและภาพหมู่",
    features: [
      "ถ่ายไม่จำกัดจำนวนภาพ ปรับโทนสีครบทุกใบ",
      "ส่งภาพไฮไลต์สำหรับ PR / Social หลังจบงาน",
      "ส่งมอบไฟล์ครบชุดภายใน 5–7 วัน",
    ],
    sample_photos: [
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
        filename: "Event 1",
      },
      {
        type: "url",
        url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
        filename: "Event 2",
      },
    ],
    is_featured: false,
    is_published: true,
    sort_order: 5,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

export function getStudioMediaUrl(
  item: InvitationMediaItem | null | undefined,
  variant: "thumb" | "view" = "view"
): string | null {
  if (!item) return null;
  if (item.type === "url" && item.url?.trim()) {
    return item.url.trim();
  }
  if (item.type === "drive" && item.fileId?.trim()) {
    return `/api/media/studio/${encodeURIComponent(item.fileId.trim())}?variant=${variant}`;
  }
  return null;
}
