import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { hashClientAddress, hashToken, newShareToken, seal } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const clean = (value: FormDataEntryValue | null, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  let language: "th" | "en" = "th";
  try {
    const origin = request.headers.get("origin");
    if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "คำขอนี้ไม่ถูกต้อง" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    const form = await request.formData();
    const to = clean(form.get("to"), 80);
    const from = clean(form.get("from"), 80);
    const message = clean(form.get("message"), 1600);
    const recipientType = clean(form.get("recipientType"), 20);
    const openAt = clean(form.get("openAt"), 40);
    const style = clean(form.get("style"), 20);
    language = clean(form.get("language"), 2) === "en" ? "en" : "th";
    const messageFor = (thai: string, english: string) => language === "en" ? english : thai;
    const unlockTime = Date.parse(openAt);
    if (!to || !from || !message || message.length < 2 || !Number.isFinite(unlockTime) || !["partner", "family", "friend", "special"].includes(recipientType)) {
      return NextResponse.json({ error: messageFor("กรอกชื่อ คำอวยพร และเวลาเปิดให้ครบก่อนนะ", "Please complete the names, message, and opening time.") }, { status: 400 });
    }
    if (! ["puzzle", "curtain", "glow"].includes(style)) {
      return NextResponse.json({ error: messageFor("รูปแบบการเปิดไม่ถูกต้อง", "Please choose a valid reveal style.") }, { status: 400 });
    }
    const photoCount = Number(clean(form.get("photoCount"), 1) || "0");
    let photoMimes: string[] = [];
    try { photoMimes = JSON.parse(clean(form.get("photoMimes"), 300)) as string[]; } catch { /* handled by validation below */ }
    const hasAudio = clean(form.get("hasAudio"), 5) === "true";
    const audioClipDuration = Number(clean(form.get("audioClipDuration"), 8) || "0");
    if (!Number.isInteger(photoCount) || photoCount < 0 || photoCount > 6 || photoMimes.length !== photoCount || photoMimes.some((type) => !allowedTypes.has(type))) {
      return NextResponse.json({ error: messageFor("เลือกรูปได้ไม่เกิน 6 รูป รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 3 MB ต่อรูป", "Choose up to 6 JPG, PNG, or WebP photos, up to 3 MB each.") }, { status: 400 });
    }
    if (hasAudio && (!Number.isFinite(audioClipDuration) || audioClipDuration <= 0 || audioClipDuration > 15.05)) {
      return NextResponse.json({ error: messageFor("ช่วงเพลงต้องยาวไม่เกิน 15 วินาที", "The selected song segment must be no longer than 15 seconds.") }, { status: 400 });
    }

    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
    const { data: allowed, error: limitError } = await getSupabaseAdmin().rpc("consume_greeting_create_limit", { p_client_hash: hashClientAddress(address) });
    if (limitError) throw limitError;
    if (!allowed) return NextResponse.json({ error: messageFor("รออีก 10 วินาทีก่อนสร้างการ์ดใบถัดไปนะ", "Please wait 10 seconds before creating another card.") }, { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "10" } });

    const token = newShareToken();
    const photoPaths = photoMimes.map(() => `${crypto.randomUUID()}.jpg`);
    const audioPath = hasAudio ? `${crypto.randomUUID()}.wav` : null;
    const mediaReady = photoPaths.length === 0 && !audioPath;
    const encryptedPayload = seal({ to, from, message, recipientType, language, photoMime: photoMimes[0] ?? null, photoMimes, photoPaths, audioPath, audioClipDuration, mediaReady });
    const { error: insertError } = await getSupabaseAdmin().from("greetings").insert({ token_hash: hashToken(token), open_at: new Date(unlockTime).toISOString(), reveal_style: style, encrypted_payload: encryptedPayload, image_path: photoPaths[0] ?? null });
    if (insertError) throw insertError;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    return NextResponse.json({ shareUrl: new URL(`/open/${token}`, baseUrl).toString() }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not create greeting", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: language === "en" ? "Could not save the card. Please try again." : "บันทึกการ์ดไม่สำเร็จ ลองอีกครั้งได้เลย" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
