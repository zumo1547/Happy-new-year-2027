import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, unseal, unsealBytes } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Payload = { audioPath?: string | null; mediaReady?: boolean };

export async function GET(request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  try {
    const supabase = getSupabaseAdmin();
    const { data: row, error } = await supabase.from("greetings").select("open_at,encrypted_payload").eq("token_hash", hashToken(token)).maybeSingle();
    if (error || !row || new Date(row.open_at).getTime() > Date.now()) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const payload = unseal<Payload>(row.encrypted_payload);
    if (payload.mediaReady === false || !payload.audioPath || !/^[a-f0-9-]{36}\.wav$/.test(payload.audioPath)) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const { data: stored, error: downloadError } = await supabase.storage.from("greeting-photos").download(payload.audioPath);
    if (downloadError || !stored) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    const bytes = unsealBytes(Buffer.from(await stored.arrayBuffer()));
    const range = request.headers.get("range");
    const headers = { "Content-Type": "audio/wav", "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes" };
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) return new NextResponse(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${bytes.length}` } });
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
      if (start > end || start >= bytes.length) return new NextResponse(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${bytes.length}` } });
      const chunk = bytes.subarray(start, end + 1);
      return new NextResponse(new Uint8Array(chunk), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${bytes.length}`, "Content-Length": String(chunk.length) } });
    }
    return new NextResponse(new Uint8Array(bytes), { headers: { ...headers, "Content-Length": String(bytes.length) } });
  } catch (error) {
    console.error("Could not open greeting audio", error instanceof Error ? error.message : "unknown error");
    return new NextResponse(null, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
