import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { unseal } from "@/lib/seal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  try {
    const supabase = getSupabaseAdmin();
    const now = new Date();
    const count = async (filters: Array<{ column: string; operator: "gt" | "gte" | "lte" | "lt" | "eq" | "not"; value: string }> = []) => {
      let query = supabase.from("greetings").select("token_hash", { count: "exact", head: true });
      for (const filter of filters) {
        if (filter.operator === "gt") query = query.gt(filter.column, filter.value);
        else if (filter.operator === "gte") query = query.gte(filter.column, filter.value);
        else if (filter.operator === "lte") query = query.lte(filter.column, filter.value);
        else if (filter.operator === "lt") query = query.lt(filter.column, filter.value);
        else if (filter.operator === "eq") query = query.eq(filter.column, filter.value);
        else query = query.not(filter.column, "is", null);
      }
      const result = await query;
      if (result.error) throw result.error;
      return result.count ?? 0;
    };
    const recentPromise = supabase.from("greetings").select("created_at,open_at,reveal_style,image_path,encrypted_payload").order("created_at", { ascending: false }).limit(10);
    const mediaPromise = (async () => {
      let offset = 0;
      let photoCount = 0;
      let audioCount = 0;
      let greetingsWithAudio = 0;
      while (true) {
        const { data: rows, error: mediaError } = await supabase.from("greetings").select("image_path,encrypted_payload").order("created_at", { ascending: true }).range(offset, offset + 499);
        if (mediaError) throw mediaError;
        for (const row of rows ?? []) {
          try {
            const payload = unseal<{ photoPaths?: string[]; audioPath?: string | null; mediaReady?: boolean }>(row.encrypted_payload);
            if (payload.mediaReady === false) continue;
            photoCount += payload.photoPaths?.length ?? (row.image_path ? 1 : 0);
            if (payload.audioPath) { audioCount++; greetingsWithAudio++; }
          } catch {
            if (row.image_path) photoCount++;
          }
        }
        if (!rows || rows.length < 500) break;
        offset += 500;
      }
      return { photoCount, audioCount, greetingsWithAudio };
    })();
    const totalsPromise = Promise.all([
      count(),
      count([{ column: "open_at", operator: "gt", value: now.toISOString() }]),
      count([{ column: "open_at", operator: "lte", value: now.toISOString() }]),
      count([{ column: "image_path", operator: "not", value: "" }]),
      count([{ column: "reveal_style", operator: "eq", value: "puzzle" }]),
      count([{ column: "reveal_style", operator: "eq", value: "curtain" }]),
      count([{ column: "reveal_style", operator: "eq", value: "glow" }]),
    ]);
    const dailyPromise = Promise.all(Array.from({ length: 14 }, async (_, index) => {
      const start = new Date(now);
      start.setUTCHours(0, 0, 0, 0);
      start.setUTCDate(start.getUTCDate() - (13 - index));
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      const total = await count([{ column: "created_at", operator: "gte", value: start.toISOString() }, { column: "created_at", operator: "lt", value: end.toISOString() }]);
      return { date: start.toISOString().slice(0, 10), count: total };
    }));
    const [[total, waiting, opened, withPhoto, puzzle, curtain, glow], recentResult, daily, media] = await Promise.all([totalsPromise, recentPromise, dailyPromise, mediaPromise]);
    if (recentResult.error) throw recentResult.error;
    const recent = (recentResult.data ?? []).map((row) => {
      let photoCount = row.image_path ? 1 : 0;
      let hasAudio = false;
      try {
        const payload = unseal<{ photoPaths?: string[]; audioPath?: string | null; mediaReady?: boolean }>(row.encrypted_payload);
        if (payload.mediaReady === false) return { createdAt: row.created_at, openAt: row.open_at, style: row.reveal_style, photoCount: 0, hasAudio: false };
        photoCount = payload.photoPaths?.length ?? photoCount;
        hasAudio = Boolean(payload.audioPath);
      } catch { /* Keep the legacy image count if an older payload cannot be decoded. */ }
      return { createdAt: row.created_at, openAt: row.open_at, style: row.reveal_style, photoCount, hasAudio };
    });
    return NextResponse.json({ total, waiting, opened, withPhoto, media, styles: { puzzle, curtain, glow }, daily, recent, updatedAt: now.toISOString() }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Admin overview unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not load admin overview." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
