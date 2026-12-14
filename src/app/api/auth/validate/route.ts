import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { generateToken } from "@/lib/auth";
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth-cookie";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const user = await getAuthUser(request);
  const response = NextResponse.json(user ? { success: true, user } : { success: false, error: "Authentication required." },
    { status: user ? 200 : 401, headers: { "Cache-Control": "no-store" } });
  if (user) response.cookies.set(AUTH_COOKIE_NAME, generateToken(user), getAuthCookieOptions());
  return response;
}
