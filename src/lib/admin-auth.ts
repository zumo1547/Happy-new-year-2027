import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE = "hpy-admin-session";
const SESSION_SECONDS = 8 * 60 * 60;
const attempts = new Map<string, { count: number; resetAt: number }>();

export function adminPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD;
}

export function passwordMatches(candidate: string, expected: string) {
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function canTryLogin(client: string) {
  const now = Date.now();
  if (attempts.size > 2000) for (const [key, state] of attempts) if (state.resetAt <= now) attempts.delete(key);
  const state = attempts.get(client);
  if (state && state.resetAt > now && state.count >= 8) return false;
  if (!state || state.resetAt <= now) attempts.set(client, { count: 1, resetAt: now + 15 * 60_000 });
  else state.count += 1;
  return true;
}

export function clearLoginAttempts(client: string) {
  attempts.delete(client);
}

function signature(expires: string, password: string) {
  return createHmac("sha256", password).update(`hpy-admin:${expires}`).digest("base64url");
}

export function setAdminSession(response: NextResponse, password: string) {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  response.cookies.set(ADMIN_COOKIE, `${expires}.${signature(expires, password)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function clearAdminSession(response: NextResponse) {
  response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}

export function isAdmin(request: NextRequest) {
  const password = adminPassword();
  const cookie = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!password || !cookie) return false;
  const [expires, received] = cookie.split(".");
  if (!expires || !received || !/^\d{10}$/.test(expires) || Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(signature(expires, password));
  const actual = Buffer.from(received);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
