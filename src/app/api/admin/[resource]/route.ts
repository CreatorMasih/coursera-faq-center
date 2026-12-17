import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllHelpCenterData, saveResourceCollection } from "@/lib/sheets/repository";
import {
  AnnouncementSchema,
  CategorySchema,
  CourseSchema,
  FaqSchema,
  GuideSchema,
  OnboardingStepSchema,
  ResourceSchema,
  SiteSettingsSchema,
  SupportContactSchema,
  type AdminRole,
  type ResourceKey,
} from "@/lib/types";
import { z } from "zod";

const RESOURCE_SCHEMAS: Record<ResourceKey, z.ZodTypeAny> = {
  faqs: z.array(FaqSchema),
  courses: z.array(CourseSchema),
  categories: z.array(CategorySchema),
  announcements: z.array(AnnouncementSchema),
  supportContacts: z.array(SupportContactSchema),
  guides: z.array(GuideSchema),
  onboardingSteps: z.array(OnboardingStepSchema),
  resources: z.array(ResourceSchema),
  settings: SiteSettingsSchema,
};

async function requireAdmin(): Promise<{ role: AdminRole; email: string } | null> {
  const session = await auth();
  const role = (session?.user as { role?: AdminRole } | undefined)?.role;
  const email = session?.user?.email ?? "";
  if (!role) return null;
  return { role, email };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  const data = await getAllHelpCenterData();

  if (resource === "all") {
    return NextResponse.json({ role: admin.role, email: admin.email, data });
  }

  if (!(resource in RESOURCE_SCHEMAS)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  return NextResponse.json({
    role: admin.role,
    items: data[resource as ResourceKey],
  });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  if (!(resource in RESOURCE_SCHEMAS)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const resourceKey = resource as ResourceKey;

  // Editors cannot alter global branding settings
  if (resourceKey === "settings" && admin.role === "EDITOR") {
    return NextResponse.json(
      { error: "Only Admins or Super Admins can edit branding settings." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = RESOURCE_SCHEMAS[resourceKey].safeParse(body.items);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await saveResourceCollection(resourceKey, parsed.data);
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    console.error(`[API /admin/${resource}] Error:`, err);
    return NextResponse.json({ error: "Failed to save changes" }, { status: 500 });
  }
}
