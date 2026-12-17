import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublicHelpCenterData, recordSearchLog } from "@/lib/sheets/repository";
import { runGroundedAssistant } from "@/lib/search";

const AssistantRequestSchema = z.object({
  query: z.string().trim().min(2).max(300),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AssistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a question (at least 2 characters)." },
        { status: 400 }
      );
    }

    const { query } = parsed.data;
    const data = await getPublicHelpCenterData();

    const response = runGroundedAssistant({
      query,
      faqs: data.faqs,
      guides: data.guides,
      courses: data.courses,
      supportContacts: data.supportContacts,
    });

    recordSearchLog({
      log_id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      query,
      results_count: response.matched ? 1 + response.relatedFaqs.length : 0,
      created_at: new Date().toISOString(),
    }).catch(() => {});

    return NextResponse.json(response);
  } catch (err) {
    console.error("[API /assistant] Error:", err);
    return NextResponse.json(
      { error: "Assistant is temporarily unavailable. Please browse the FAQs or contact support." },
      { status: 500 }
    );
  }
}
