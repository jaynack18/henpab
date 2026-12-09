# คู่มือการติดตั้งและใช้งาน เห็นภาพสตูดิโอ (HENPAB STUDIO)

เว็บระบบแกลเลอรีออนไลน์เชื่อมต่อกับ Google Drive (OAuth 2.0) พัฒนาด้วย Next.js + Supabase + Vercel

---

## 1. ทดลองรันในเครื่องทันที (ยังไม่ต่อ Supabase / Google ก็ดูหน้า `/` และ `/demo` ได้)

```powershell
# ถ้าใช้ Windows PowerShell และ npm.ps1 ถูกจำกัดสิทธิ์ ให้ใช้ npm.cmd
npm.cmd install
npm.cmd run dev
```

เปิดเบราว์เซอร์ไปที่:
- หน้าแรกสตูดิโอ: `http://localhost:3000/`
- หน้าตัวอย่างแกลเลอรี: `http://localhost:3000/demo`
- หน้าเข้าสู่ระบบหลังบ้าน: `http://localhost:3000/admin/login`

---

## 2. ตั้งค่าฐานข้อมูล Supabase

1. สร้างโปรเจกต์ใหม่ที่ [supabase.com](https://supabase.com)
2. ไปที่ **SQL Editor** แล้วคัดลอกคำสั่งทั้งหมดจากไฟล์ `supabase/migrations/0001_initial_schema.sql` มารัน (Run)
3. ไปที่ **Project Settings → API** แล้วเก็บค่า 2 อย่างไว้:
   - `Project URL` → ใส่ใน `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` key (Secret) → ใส่ใน `SUPABASE_SERVICE_ROLE_KEY`

---

## 3. ตั้งค่า Google Cloud OAuth 2.0 (เชื่อมต่อ Google Drive)

1. เข้า [Google Cloud Console](https://console.cloud.google.com/) และสร้างโปรเจกต์ใหม่
2. ไปที่ **APIs & Services → Library** ค้นหาและกด **Enable** ตัว **Google Drive API**
3. ไปที่ **Google Auth Platform (OAuth consent screen)**:
   - เลือก **External**
   - ใส่ชื่อแอป (เช่น `HENPAB STUDIO Gallery`)
   - เพิ่ม Scope: `openid`, `email`, `profile`, และ `https://www.googleapis.com/auth/drive.readonly`
   - หากยังอยู่ในสถานะ **Testing** ให้เพิ่มอีเมลสตูดิโอของคุณลงใน **Test users** ด้วย
4. ไปที่ **Clients / Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized redirect URIs** ให้ใส่ทั้ง 2 ค่า:
     - `http://localhost:3000/api/auth/callback`
     - `https://your-domain.vercel.app/api/auth/callback` (โดเมนจริงของคุณบน Vercel)
5. คัดลอก **Client ID** (`GOOGLE_CLIENT_ID`) และ **Client Secret** (`GOOGLE_CLIENT_SECRET`)

---

## 4. สร้างไฟล์ `.env.local`

คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วกรอกค่าให้ครบ:

สร้างคีย์สุ่มสำหรับ `SESSION_SECRET` และ `TOKEN_ENCRYPTION_KEY` (รัน 2 ครั้งเพื่อได้ค่า 64 ตัวอักษรคนละชุด):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback

ADMIN_EMAILS=your-studio-email@gmail.com

SESSION_SECRET=64-hex-characters
TOKEN_ENCRYPTION_KEY=another-64-hex-characters
```

---

## 5. เชื่อมต่อ Google Drive และสร้างแกลเลอรีแรก

1. เปิด `http://localhost:3000/admin` แล้วกด **Sign in with Google** ด้วยอีเมลที่อยู่ใน `ADMIN_EMAILS`
2. กดอนุญาตสิทธิ์ดูไฟล์ Google Drive (`drive.readonly`)
3. กด **สร้างแกลเลอรีใหม่** → **เลือกโฟลเดอร์ Drive** → ตั้งชื่องาน, URL Slug, ธีม Light/Dark, รหัสผ่าน, วันหมดอายุ แล้วกด **สร้างและซิงก์ภาพทันที**
4. **การจัดโฟลเดอร์แนะนำใน Google Drive:**
   - 1 โฟลเดอร์หลักต่องาน (ตั้งเป็น Private ได้เลย)
   - สร้างโฟลเดอร์ย่อยข้างใน เช่น `01 พิธีเช้า`, `02 งานเลี้ยงเย็น` เพื่อให้หน้าเว็บแบ่งแถบหมวดหมู่ให้อัตโนมัติ

---

## 6. Deploy ขึ้น Vercel

1. Push โค้ดขึ้น GitHub หรือเชื่อมโฟลเดอร์เข้า Vercel
2. เพิ่ม Environment Variables ทั้งหมดจาก `.env.local` ลงใน **Vercel Project Settings → Environment Variables** โดยเปลี่ยน:
   - `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app`
   - `GOOGLE_REDIRECT_URI=https://your-domain.vercel.app/api/auth/callback`
3. กด Deploy และตรวจสอบว่าเพิ่มโดเมนจริงลงใน Google Cloud Authorized Redirect URIs แล้ว
