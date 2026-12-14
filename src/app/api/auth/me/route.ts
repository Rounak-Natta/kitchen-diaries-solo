import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const user = await getAuthUser(request);
  return NextResponse.json(user ? { success: true, data: { user } } : { success: false, error: "Unauthorized" },
    { status: user ? 200 : 401, headers: { "Cache-Control": "no-store" } });
}
