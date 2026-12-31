import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, unseal, unsealBytes } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Payload = { photoMime?: "image/jpeg" | "image/png" | "image/webp" | null; photoMimes?: string[]; photoPaths?: string[]; mediaReady?: boolean };

export async function GET(request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("greetings").select("open_at,image_path,encrypted_payload").eq("token_hash", hashToken(token)).maybeSingle();
    if (error || !data || new Date(data.open_at).getTime() > Date.now()) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const payload = unseal<Payload>(data.encrypted_payload);
    if (payload.mediaReady === false) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const index = Number(request.nextUrl.searchParams.get("index") || "0");
    const paths = payload.photoPaths?.length ? payload.photoPaths : data.image_path ? [data.image_path] : [];
    const mime = payload.photoMimes?.[index] ?? payload.photoMime;
    const path = paths[index];
    if (!Number.isInteger(index) || index < 0 || !path || typeof mime !== "string" || !["image/jpeg", "image/png", "image/webp"].includes(mime)) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const { data: file, error: fileError } = await supabase.storage.from("greeting-photos").download(path);
    if (fileError) throw fileError;
    const clear = unsealBytes(Buffer.from(await file.arrayBuffer()));
    return new NextResponse(new Uint8Array(clear), { headers: { "Content-Type": mime, "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff", "Content-Length": String(clear.byteLength) } });
  } catch (error) {
    console.error("Could not open greeting photo", error instanceof Error ? error.message : "unknown error");
    return new NextResponse(null, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
