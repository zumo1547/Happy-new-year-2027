import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, unseal } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Payload = { to: string; from: string; message: string; recipientType: string; language?: "th" | "en"; photoMime?: string | null; photoMimes?: string[]; photoPaths?: string[]; audioPath?: string | null; audioClipDuration?: number; mediaReady?: boolean };

export async function GET(_request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return NextResponse.json({ error: "การ์ดนี้ไม่พร้อมใช้งาน" }, { status: 404 });
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("greetings").select("open_at,reveal_style,encrypted_payload,image_path").eq("token_hash", hashToken(token)).maybeSingle();
    if (error || !data) return NextResponse.json({ error: "การ์ดนี้ไม่พร้อมใช้งาน" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    const payload = unseal<Payload>(data.encrypted_payload);
    if (payload.mediaReady === false) return NextResponse.json({ error: "การ์ดยังบันทึกสื่อไม่ครบ" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    const language = payload.language === "en" ? "en" : "th";
    if (new Date(data.open_at).getTime() > Date.now()) return NextResponse.json({ state: "locked", openAt: data.open_at, language }, { headers: { "Cache-Control": "no-store" } });
    const paths = payload.photoPaths?.length ? payload.photoPaths : data.image_path ? [data.image_path] : [];
    const photoUrls = paths.map((_, index) => `/api/greetings/${token}/photo?index=${index}`);
    const photoUrl = photoUrls[0] ?? null;
    const audioUrl = payload.audioPath ? `/api/greetings/${token}/audio` : null;
    return NextResponse.json({ state: "open", to: payload.to, from: payload.from, message: payload.message, recipientType: payload.recipientType, language, photoUrl, photoUrls, audioUrl, audioDuration: payload.audioClipDuration ?? null, style: data.reveal_style }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Could not open greeting", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "เปิดการ์ดไม่สำเร็จ ลองโหลดหน้าใหม่อีกครั้งนะ" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
