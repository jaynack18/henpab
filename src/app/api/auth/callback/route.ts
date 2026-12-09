import { NextRequest, NextResponse } from "next/server";
import {
  consumeOAuthStateCookie,
  isAdminEmailAllowed,
  setAdminSessionCookie,
} from "@/lib/auth";
import {
  exchangeCodeForTokens,
  fetchGoogleUserInfo,
  saveOAuthConnection,
} from "@/lib/google-drive";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const errorParam = searchParams.get("error");
  if (errorParam) {
    return NextResponse.redirect(
      new URL(`/admin/login?error=${encodeURIComponent(errorParam)}`, origin)
    );
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const expectedState = await consumeOAuthStateCookie();

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/admin/login?error=invalid_state", origin));
  }

  try {
    const tokens = await exchangeCodeForTokens(code, origin);
    const userInfo = await fetchGoogleUserInfo(tokens.access_token);

    if (!isAdminEmailAllowed(userInfo.email)) {
      return NextResponse.redirect(new URL("/admin/login?error=unauthorized_email", origin));
    }

    await saveOAuthConnection({
      email: userInfo.email,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresIn: tokens.expires_in,
    });

    await setAdminSessionCookie({
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
    });

    return NextResponse.redirect(new URL("/admin", origin));
  } catch (err) {
    const msg = err instanceof Error ? err.message : "oauth_failed";
    return NextResponse.redirect(
      new URL(`/admin/login?error=${encodeURIComponent(msg)}`, origin)
    );
  }
}
