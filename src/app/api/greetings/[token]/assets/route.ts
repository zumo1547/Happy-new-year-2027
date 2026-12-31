import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, seal, sealBytes, unseal } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageBytes = 3 * 1024 * 1024;
const maxAudioBytes = 4 * 1024 * 1024;

type GreetingPayload = {
  photoMimes?: string[];
  photoPaths?: string[];
  audioPath?: string | null;
  mediaReady?: boolean;
};

function wavDuration(bytes: Buffer) {
  if (bytes.length < 44 || bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") return null;
  let byteRate = 0;
  let dataBytes = 0;
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const name = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (body + size > bytes.length) return null;
    if (name === "fmt " && size >= 16) {
      const format = bytes.readUInt16LE(body);
      const channels = bytes.readUInt16LE(body + 2);
      const sampleRate = bytes.readUInt32LE(body + 4);
      byteRate = bytes.readUInt32LE(body + 8);
      const bitDepth = bytes.readUInt16LE(body + 14);
      if (format !== 1 || channels < 1 || channels > 2 || sampleRate > 32000 || bitDepth !== 16) return null;
    }
    if (name === "data") dataBytes = size;
    offset = body + size + (size % 2);
  }
  return byteRate > 0 && dataBytes > 0 ? dataBytes / byteRate : null;
}

export async function POST(request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return NextResponse.json({ error: "Card not found" }, { status: 404 });
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request" }, { status: 403, headers: { "Cache-Control": "no-store" } });

  try {
    const supabase = getSupabaseAdmin();
    const { data: row, error } = await supabase.from("greetings").select("encrypted_payload").eq("token_hash", hashToken(token)).maybeSingle();
    if (error || !row) return NextResponse.json({ error: "Card not found" }, { status: 404 });
    const payload = unseal<GreetingPayload>(row.encrypted_payload);
    if (payload.mediaReady) return NextResponse.json({ error: "Card media is already finalized" }, { status: 409 });
    const form = await request.formData();
    const action = form.get("action");
    if (action === "complete") {
      const paths = [...(payload.photoPaths ?? []), ...(payload.audioPath ? [payload.audioPath] : [])];
      const checks = await Promise.all(paths.map((path) => supabase.storage.from("greeting-photos").download(path)));
      if (checks.some((check) => check.error || !check.data)) return NextResponse.json({ error: "Some media uploads are missing" }, { status: 409, headers: { "Cache-Control": "no-store" } });
      const { error: updateError } = await supabase.from("greetings").update({ encrypted_payload: seal({ ...payload, mediaReady: true }) }).eq("token_hash", hashToken(token));
      if (updateError) throw updateError;
      return NextResponse.json({ ready: true }, { headers: { "Cache-Control": "no-store" } });
    }

    const file = form.get("file");
    const kind = form.get("kind");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file to upload" }, { status: 400 });
    let path: string | undefined;
    if (kind === "photo") {
      const index = Number(form.get("index"));
      const paths = payload.photoPaths ?? [];
      const mimes = payload.photoMimes ?? [];
      if (!Number.isInteger(index) || index < 0 || index >= paths.length || !imageTypes.has(file.type) || file.type !== mimes[index] || file.size > maxImageBytes) {
        return NextResponse.json({ error: "Invalid photo upload" }, { status: 400, headers: { "Cache-Control": "no-store" } });
      }
      path = paths[index];
    } else if (kind === "audio") {
      if (!payload.audioPath || file.type !== "audio/wav" || file.size > maxAudioBytes) return NextResponse.json({ error: "Invalid audio clip" }, { status: 400, headers: { "Cache-Control": "no-store" } });
      const duration = wavDuration(Buffer.from(await file.arrayBuffer()));
      if (!duration || duration > 30.05) return NextResponse.json({ error: "The audio clip must be 30 seconds or shorter" }, { status: 400, headers: { "Cache-Control": "no-store" } });
      path = payload.audioPath;
    }
    if (!path || !/^[a-f0-9-]{36}\.(jpg|wav)$/.test(path)) return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
    const { error: uploadError } = await supabase.storage.from("greeting-photos").upload(path, sealBytes(Buffer.from(await file.arrayBuffer())), { contentType: "application/octet-stream", cacheControl: "3600", upsert: true });
    if (uploadError) throw uploadError;
    return NextResponse.json({ uploaded: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not save greeting media", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not save the selected media" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
