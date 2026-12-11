import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminSession,
  setAdminSessionCookie,
} from "@/lib/auth";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    await clearAdminSessionCookie();
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  const updated = await setAdminSessionCookie({
    email: session.email,
    name: session.name,
    picture: session.picture,
    iat: session.iat,
    absExp: session.absExp,
  });

  return NextResponse.json({
    ok: true,
    ...updated,
  });
}
