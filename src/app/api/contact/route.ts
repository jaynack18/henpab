import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const contactSubmitSchema = z.object({
  name: z.string().min(1, "กรุณาระบุชื่อ").max(160),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง").max(200),
  phone: z.string().max(80).optional(),
  address: z.string().max(400).optional(),
  subject: z.string().max(250).optional(),
  message: z.string().min(1, "กรุณากรอกข้อความ").max(3000),
  website: z.string().optional(), // honeypot
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "ระบบยังไม่พร้อมรับข้อความ กรุณาติดต่อทางอีเมลหรือเบอร์โทรด้านข้าง" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSubmitSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message || "กรุณากรอกข้อมูลให้ครบถ้วน";
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const d = parsed.data;
    // Honeypot bot filter: quietly pretend success
    if (d.website && d.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const emptyToNull = (val?: string) => {
      const trimmed = val?.trim();
      return trimmed ? trimmed : null;
    };

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("contact_messages").insert({
      name: d.name.trim(),
      email: d.email.trim(),
      phone: emptyToNull(d.phone),
      address: emptyToNull(d.address),
      subject: emptyToNull(d.subject),
      message: d.message.trim(),
      is_read: false,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "ส่งข้อความไม่สำเร็จ";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
