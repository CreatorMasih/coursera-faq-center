import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllHelpCenterData, triggerCacheRevalidation } from "@/lib/sheets/repository";

export async function POST(request: Request) {
  const secretHeader = request.headers.get("x-revalidate-secret");
  const expectedSecret = process.env.REVALIDATE_SECRET;
  const session = await auth();
  const isAdmin = Boolean((session?.user as { role?: string } | undefined)?.role);

  const secretValid = Boolean(expectedSecret && secretHeader === expectedSecret);

  if (!isAdmin && !secretValid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  triggerCacheRevalidation();
  const data = await getAllHelpCenterData();

  return NextResponse.json({
    ok: true,
    mode: data.mode,
    lastSyncedAt: data.lastSyncedAt,
    counts: {
      faqs: data.faqs.length,
      courses: data.courses.length,
      guides: data.guides.length,
      announcements: data.announcements.length,
    },
  });
}
