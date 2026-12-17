import { NextResponse } from "next/server";
import { z } from "zod";
import { recordFeedback } from "@/lib/sheets/repository";

const FeedbackRequestSchema = z.object({
  item_type: z.enum(["faq", "guide", "assistant"]).default("faq"),
  item_id: z.string().min(1).max(120),
  helpful: z.boolean(),
  comment: z.string().max(500).optional().default(""),
});

const ipHits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) return true;
  hits.push(now);
  ipHits.set(ip, hits);
  return false;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many feedback submissions. Please try again in a minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = FeedbackRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid feedback payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await recordFeedback({
      feedback_id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...parsed.data,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API /feedback] Error:", err);
    return NextResponse.json({ error: "Could not save feedback" }, { status: 500 });
  }
}
