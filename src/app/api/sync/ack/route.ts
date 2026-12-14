import { NextResponse } from "next/server";
export async function POST(_request: Request): Promise<Response> {
  return NextResponse.json({ success: false, error: "Legacy offline sync is disabled in the independent edition." }, { status: 410 });
}
