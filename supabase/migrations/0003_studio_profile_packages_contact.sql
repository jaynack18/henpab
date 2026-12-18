-- HENPAB STUDIO (เห็นภาพสตูดิโอ)
-- Photographer About Profile, Photo Packages & Contact Inbox

-- 1. Extend studio_settings with Photographer About fields
alter table public.studio_settings
  add column if not exists about_name text,
  add column if not exists about_role text,
  add column if not exists about_bio text,
  add column if not exists about_portrait jsonb,
  add column if not exists about_stats jsonb not null default '[]'::jsonb;

-- 2. Photography Packages & Rates
create table if not exists public.photo_packages (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('wedding', 'prewedding', 'ordination', 'graduation', 'event')),
  title text not null,
  price_label text not null,
  duration_label text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  sample_photos jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_photo_packages_published_order
  on public.photo_packages (is_published, sort_order, created_at);

alter table public.photo_packages enable row level security;

drop policy if exists "Public can read published photo_packages" on public.photo_packages;
create policy "Public can read published photo_packages"
  on public.photo_packages
  for select
  to anon, authenticated
  using (is_published = true);

-- Seed 5 starter packages only when table is empty
insert into public.photo_packages (
  category,
  title,
  price_label,
  duration_label,
  description,
  features,
  sample_photos,
  is_featured,
  is_published,
  sort_order
)
select
  seed.category,
  seed.title,
  seed.price_label,
  seed.duration_label,
  seed.description,
  seed.features,
  seed.sample_photos,
  seed.is_featured,
  seed.is_published,
  seed.sort_order
from (
  values
    (
      'wedding',
      'Wedding Ceremony & Reception',
      '฿14,900',
      'เต็มวัน (8–10 ชม.)',
      'ถ่ายทอดทุกช่วงเวลาสำคัญตั้งแต่งานเช้าพิธีไทย/จีน จนถึงงานฉลองมงคลสมรส ด้วยโทนสีนุ่มนวลเป็นธรรมชาติ',
      '["ช่างภาพหลัก 1 ท่าน + ผู้ช่วยจัดแสง","ถ่ายไม่จำกัดจำนวนภาพ ปรับแต่งโทนสีทุกใบ","ส่งมอบงานผ่านแกลเลอรีออนไลน์ & Google Drive ภายใน 14 วัน","ส่งภาพไฮไลต์ภายใน 24–48 ชม."]'::jsonb,
      '[{"type":"url","url":"https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80","filename":"Wedding Moment 1"},{"type":"url","url":"https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80","filename":"Wedding Moment 2"},{"type":"url","url":"https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80","filename":"Wedding Moment 3"}]'::jsonb,
      true,
      true,
      1
    ),
    (
      'prewedding',
      'Pre-Wedding Editorial',
      '฿8,900',
      'ครึ่งวัน (4–5 ชม.)',
      'ถ่ายภาพพรีเวดดิ้งในสไตล์เรียบหรู เป็นธรรมชาติ สะท้อนตัวตนของคู่รัก ทั้งแบบ Outdoor และ Indoor Studio',
      '["ช่วยวางแผนโลเคชั่นและมูดโทนชุดก่อนวันถ่าย","ปรับแต่งสีและรีทัชผิวละเอียด 40 ภาพ + ส่งไฟล์ปรับสีทั้งหมด","แกลเลอรีออนไลน์ส่วนตัวสำหรับดาวน์โหลดความละเอียดสูง"]'::jsonb,
      '[{"type":"url","url":"https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80","filename":"Pre-wedding 1"},{"type":"url","url":"https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80","filename":"Pre-wedding 2"},{"type":"url","url":"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80","filename":"Pre-wedding 3"}]'::jsonb,
      false,
      true,
      2
    ),
    (
      'ordination',
      'พิธีอุปสมบท (งานบวช)',
      '฿5,900',
      'ครึ่งวันเช้า (4–5 ชม.)',
      'บันทึกภาพความทรงจำอันทรงคุณค่าในวันสำคัญของครอบครัว ตั้งแต่พิธีปลงผม แห่นาค จนถึงพิธีในพระอุโบสถและฉลองพระใหม่',
      '["ช่างภาพ 1 ท่าน เก็บภาพครบทุกช่วงพิธี","ถ่ายไม่จำกัดจำนวนภาพ ปรับแต่งแสงสีครบทุกใบ","ส่งมอบผ่านลิงก์ออนไลน์ภายใน 7–10 วัน"]'::jsonb,
      '[{"type":"url","url":"https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=1200&q=80","filename":"Ordination 1"},{"type":"url","url":"https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80","filename":"Ordination 2"}]'::jsonb,
      false,
      true,
      3
    ),
    (
      'graduation',
      'Graduation & Portrait',
      '฿3,500',
      'ครึ่งวัน (3–4 ชม.)',
      'ถ่ายภาพนอกรอบหรือวันจริง ทั้งเดี่ยว คู่ และกลุ่มเพื่อน บรรยากาศเป็นกันเอง แนะนำท่าโพสอย่างเป็นธรรมชาติ',
      '["ไม่จำกัดจำนวนช็อต ปรับโทนสีครบทุกใบ","ส่งภาพตัวอย่างพร้อมลงโซเชียลภายใน 48 ชม.","ส่งไฟล์ต้นฉบับทั้งหมดผ่านแกลเลอรีออนไลน์"]'::jsonb,
      '[{"type":"url","url":"https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80","filename":"Graduation 1"},{"type":"url","url":"https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80","filename":"Graduation 2"}]'::jsonb,
      false,
      true,
      4
    ),
    (
      'event',
      'Private Event & Party',
      '฿6,500',
      '4 ชม.',
      'เก็บภาพบรรยากาศงานเลี้ยงสังสรรค์ งานวันเกิด งานเปิดร้าน หรืออีเวนต์ส่วนตัว ครบทั้งภาพแคนดิดและภาพหมู่',
      '["ถ่ายไม่จำกัดจำนวนภาพ ปรับโทนสีครบทุกใบ","ส่งภาพไฮไลต์สำหรับ PR / Social หลังจบงาน","ส่งมอบไฟล์ครบชุดภายใน 5–7 วัน"]'::jsonb,
      '[{"type":"url","url":"https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80","filename":"Event 1"},{"type":"url","url":"https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80","filename":"Event 2"}]'::jsonb,
      false,
      true,
      5
    )
) as seed(
  category,
  title,
  price_label,
  duration_label,
  description,
  features,
  sample_photos,
  is_featured,
  is_published,
  sort_order
)
where not exists (select 1 from public.photo_packages);

-- 3. Contact Messages Inbox (server-only via service role; zero public RLS policies)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  address text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created
  on public.contact_messages (is_read, created_at desc);

alter table public.contact_messages enable row level security;
