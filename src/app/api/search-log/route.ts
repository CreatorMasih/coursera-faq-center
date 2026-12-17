import { NextResponse } from "next/server";
import { z } from "zod";
import { recordSearchLog } from "@/lib/sheets/repository";

const SearchLogRequestSchema = z.object({
  query: z.string().trim().min(2).max(160),
  results_count: z.number().int().min(0).max(500),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = SearchLogRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await recordSearchLog({
      log_id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...parsed.data,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API /search-log] Error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
