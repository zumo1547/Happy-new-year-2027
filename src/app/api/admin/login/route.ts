import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { adminPassword, canTryLogin, clearLoginAttempts, passwordMatches, setAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
  const client = createHash("sha256").update(address).digest("hex");
  if (!canTryLogin(client)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "900" } });
  const expected = adminPassword();
  if (!expected) return NextResponse.json({ error: "Admin password is not configured on the server." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    const body = await request.json();
    const password = typeof body?.password === "string" && body.password.length <= 512 ? body.password : "";
    if (!passwordMatches(password, expected)) return NextResponse.json({ error: "Incorrect admin password." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    clearLoginAttempts(client);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    setAdminSession(response, expected);
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}
