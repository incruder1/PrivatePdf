import { NextResponse } from "next/server";
import { endCurrentSession } from "../../../../lib/auth/server.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  await endCurrentSession();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}

export async function GET(request) {
  await endCurrentSession();
  return NextResponse.redirect(new URL("/", request.url));
}
