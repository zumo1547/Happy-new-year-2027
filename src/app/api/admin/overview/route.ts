import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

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
    const recentPromise = supabase.from("greetings").select("created_at,open_at,reveal_style,image_path").order("created_at", { ascending: false }).limit(10);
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
    const [[total, waiting, opened, withPhoto, puzzle, curtain, glow], recentResult, daily] = await Promise.all([totalsPromise, recentPromise, dailyPromise]);
    if (recentResult.error) throw recentResult.error;
    const recent = (recentResult.data ?? []).map((row) => ({ createdAt: row.created_at, openAt: row.open_at, style: row.reveal_style, hasPhoto: Boolean(row.image_path) }));
    return NextResponse.json({ total, waiting, opened, withPhoto, styles: { puzzle, curtain, glow }, daily, recent, updatedAt: now.toISOString() }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Admin overview unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not load admin overview." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
