import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { setOAuthStateCookie } from "@/lib/auth";
import { buildGoogleAuthUrl, isGoogleOAuthConfigured } from "@/lib/google-drive";

export async function GET(request: NextRequest) {
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/admin/login?error=oauth_not_configured", request.url));
  }

  const state = crypto.randomBytes(24).toString("hex");
  await setOAuthStateCookie(state);
  const authUrl = buildGoogleAuthUrl(state, request.nextUrl.origin);
  return NextResponse.redirect(authUrl);
}
