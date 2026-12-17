import fs from "node:fs/promises";
import path from "node:path";
import { unstable_cache, revalidateTag } from "next/cache";
import { getInitialDemoData } from "../demo-data";
import {
  AnnouncementSchema,
  CategorySchema,
  CourseSchema,
  FaqSchema,
  FeedbackSchema,
  GuideSchema,
  OnboardingStepSchema,
  ResourceSchema,
  SearchLogSchema,
  SiteSettingsSchema,
  SupportContactSchema,
  type AnnouncementItem,
  type Category,
  type CourseItem,
  type FaqItem,
  type FeedbackItem,
  type GuideItem,
  type HelpCenterData,
  type OnboardingStep,
  type ResourceItem,
  type ResourceKey,
  type SearchLog,
  type SiteSettings,
  type SupportContact,
} from "../types";
import {
  SHEET_TABS,
  appendTabRow,
  batchReadTabs,
  isGoogleSheetsConfigured,
  overwriteTab,
} from "./client";

const DEMO_STORE_PATH = path.join(process.cwd(), "data", "demo-store.json");
export const HELP_CENTER_CACHE_TAG = "help-center-data";

function parseBoolean(val?: string): boolean {
  if (!val) return false;
  return ["true", "yes", "1", "y"].includes(val.trim().toLowerCase());
}

function parseJsonSafe<T>(val: string | undefined, fallback: T): T {
  if (!val || !val.trim()) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function parseCsvList(val?: string): string[] {
  if (!val || !val.trim()) return [];
  return val
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseRelatedLinks(val?: string): { label: string; url: string }[] {
  if (!val || !val.trim()) return [];
  if (val.trim().startsWith("[")) {
    return parseJsonSafe(val, []);
  }
  return val
    .split("|")
    .map((entry) => {
      const [label, url] = entry.split("::").map((s) => s.trim());
      if (label && url) return { label, url };
      return null;
    })
    .filter((x): x is { label: string; url: string } => Boolean(x));
}

async function readDemoStore(): Promise<HelpCenterData> {
  try {
    const raw = await fs.readFile(DEMO_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as HelpCenterData;
    if (!parsed.settings || !Array.isArray(parsed.onboardingSteps)) {
      throw new Error("Legacy store schema — reinitializing");
    }
    return { ...parsed, mode: "demo" };
  } catch {
    const initial = getInitialDemoData();
    try {
      await fs.mkdir(path.dirname(DEMO_STORE_PATH), { recursive: true });
      await fs.writeFile(DEMO_STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
    } catch {
      // Read-only filesystem fallback
    }
    return initial;
  }
}

async function writeDemoStore(data: HelpCenterData): Promise<void> {
  const updated: HelpCenterData = {
    ...data,
    mode: "demo",
    lastSyncedAt: new Date().toISOString(),
  };
  await fs.mkdir(path.dirname(DEMO_STORE_PATH), { recursive: true });
  await fs.writeFile(DEMO_STORE_PATH, JSON.stringify(updated, null, 2), "utf-8");
}

async function fetchFromGoogleSheets(): Promise<HelpCenterData> {
  const fallback = getInitialDemoData();
  const tabs = await batchReadTabs(Object.values(SHEET_TABS));

  const settingsRow = tabs[SHEET_TABS.settings]?.[0];
  const parsedSettings = settingsRow ? SiteSettingsSchema.safeParse(settingsRow) : null;
  const settings: SiteSettings =
    parsedSettings && parsedSettings.success ? parsedSettings.data : fallback.settings;

  const categories: Category[] = [];
  for (const row of tabs[SHEET_TABS.categories] ?? []) {
    const parsed = CategorySchema.safeParse(row);
    if (parsed.success) categories.push(parsed.data);
  }

  const faqs: FaqItem[] = [];
  for (const row of tabs[SHEET_TABS.faqs] ?? []) {
    const parsed = FaqSchema.safeParse({
      ...row,
      related_links: parseRelatedLinks(row.related_links),
      related_faqs: parseCsvList(row.related_faqs),
      is_popular: parseBoolean(row.is_popular),
    });
    if (parsed.success) faqs.push(parsed.data);
  }

  const courses: CourseItem[] = [];
  for (const row of tabs[SHEET_TABS.courses] ?? []) {
    const parsed = CourseSchema.safeParse({
      ...row,
      skills: parseCsvList(row.skills),
      featured: parseBoolean(row.featured),
    });
    if (parsed.success) courses.push(parsed.data);
  }

  const guides: GuideItem[] = [];
  for (const row of tabs[SHEET_TABS.guides] ?? []) {
    const parsed = GuideSchema.safeParse({
      ...row,
      steps: parseJsonSafe(row.steps_json, []),
    });
    if (parsed.success) guides.push(parsed.data);
  }

  const onboardingSteps: OnboardingStep[] = [];
  for (const row of tabs[SHEET_TABS.onboardingSteps] ?? []) {
    const parsed = OnboardingStepSchema.safeParse(row);
    if (parsed.success) onboardingSteps.push(parsed.data);
  }

  const resources: ResourceItem[] = [];
  for (const row of tabs[SHEET_TABS.resources] ?? []) {
    const parsed = ResourceSchema.safeParse(row);
    if (parsed.success) resources.push(parsed.data);
  }

  const announcements: AnnouncementItem[] = [];
  for (const row of tabs[SHEET_TABS.announcements] ?? []) {
    const parsed = AnnouncementSchema.safeParse(row);
    if (parsed.success) announcements.push(parsed.data);
  }

  const supportContacts: SupportContact[] = [];
  for (const row of tabs[SHEET_TABS.supportContacts] ?? []) {
    const parsed = SupportContactSchema.safeParse({
      ...row,
      issue_types: parseCsvList(row.issue_types),
    });
    if (parsed.success) supportContacts.push(parsed.data);
  }

  const feedback: FeedbackItem[] = [];
  for (const row of tabs[SHEET_TABS.feedback] ?? []) {
    const parsed = FeedbackSchema.safeParse({
      ...row,
      helpful: parseBoolean(row.helpful),
    });
    if (parsed.success) feedback.push(parsed.data);
  }

  const searchLogs: SearchLog[] = [];
  for (const row of tabs[SHEET_TABS.searchLogs] ?? []) {
    const parsed = SearchLogSchema.safeParse(row);
    if (parsed.success) searchLogs.push(parsed.data);
  }

  return {
    mode: "google-sheets",
    lastSyncedAt: new Date().toISOString(),
    settings,
    categories: categories.sort((a, b) => a.sort_order - b.sort_order),
    faqs: faqs.sort((a, b) => a.priority - b.priority),
    courses,
    guides,
    onboardingSteps:
      onboardingSteps.length > 0
        ? onboardingSteps.sort((a, b) => a.step_number - b.step_number)
        : fallback.onboardingSteps,
    resources,
    announcements,
    supportContacts: supportContacts.sort((a, b) => a.sort_order - b.sort_order),
    feedback,
    searchLogs,
  };
}

const getCachedGoogleSheetsData = unstable_cache(
  async () => {
    try {
      return await fetchFromGoogleSheets();
    } catch (err) {
      console.error("[GoogleSheets] Failed to fetch live sheet, falling back to demo data:", err);
      return await readDemoStore();
    }
  },
  ["help-center-sheets-unified-v1"],
  {
    revalidate: 300,
    tags: [HELP_CENTER_CACHE_TAG],
  }
);

export async function getAllHelpCenterData(): Promise<HelpCenterData> {
  if (isGoogleSheetsConfigured()) {
    return getCachedGoogleSheetsData();
  }
  return readDemoStore();
}

/**
 * Returns strictly PUBLISHED data for the public student Help Center.
 * Draft items are NEVER returned to public student pages.
 */
export async function getPublicHelpCenterData() {
  const data = await getAllHelpCenterData();
  return {
    mode: data.mode,
    lastSyncedAt: data.lastSyncedAt,
    settings: data.settings,
    categories: data.categories
      .filter((c) => c.status === "published")
      .sort((a, b) => a.sort_order - b.sort_order),
    faqs: data.faqs
      .filter((f) => f.status === "published")
      .sort((a, b) => a.priority - b.priority),
    courses: data.courses.filter((c) => c.status === "published"),
    guides: data.guides.filter((g) => g.status === "published"),
    onboardingSteps: (data.onboardingSteps ?? [])
      .filter((s) => s.status === "published")
      .sort((a, b) => a.step_number - b.step_number),
    resources: data.resources.filter((r) => r.status === "published"),
    announcements: data.announcements.filter((a) => a.status === "published"),
    supportContacts: data.supportContacts
      .filter((s) => s.status === "published")
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export function triggerCacheRevalidation() {
  try {
    revalidateTag(HELP_CENTER_CACHE_TAG);
  } catch {
    // Ignore outside request context
  }
}

export async function saveResourceCollection(
  resource: ResourceKey,
  payload: unknown
): Promise<HelpCenterData> {
  if (isGoogleSheetsConfigured()) {
    await syncResourceToGoogleSheet(resource, payload);
    triggerCacheRevalidation();
    return fetchFromGoogleSheets();
  }

  const current = await readDemoStore();
  const next = {
    ...current,
    [resource]: payload,
  } as HelpCenterData;
  await writeDemoStore(next);
  triggerCacheRevalidation();
  return next;
}

export async function recordFeedback(item: FeedbackItem): Promise<void> {
  if (isGoogleSheetsConfigured()) {
    await appendTabRow(SHEET_TABS.feedback, [
      item.feedback_id,
      item.item_type,
      item.item_id,
      item.helpful ? "yes" : "no",
      item.comment,
      item.created_at,
    ]);
    triggerCacheRevalidation();
    return;
  }

  const current = await readDemoStore();
  current.feedback = [item, ...current.feedback].slice(0, 500);
  await writeDemoStore(current);
}

export async function recordSearchLog(item: SearchLog): Promise<void> {
  if (isGoogleSheetsConfigured()) {
    try {
      await appendTabRow(SHEET_TABS.searchLogs, [
        item.log_id,
        item.query,
        item.results_count,
        item.created_at,
      ]);
    } catch {
      // Optional tab
    }
    return;
  }

  const current = await readDemoStore();
  current.searchLogs = [item, ...current.searchLogs].slice(0, 500);
  await writeDemoStore(current);
}

async function syncResourceToGoogleSheet(resource: ResourceKey, payload: unknown) {
  switch (resource) {
    case "faqs": {
      const list = payload as FaqItem[];
      await overwriteTab(
        SHEET_TABS.faqs,
        [
          "faq_id",
          "category",
          "question",
          "answer",
          "keywords",
          "image_url",
          "video_url",
          "related_links",
          "related_faqs",
          "is_popular",
          "status",
          "priority",
          "updated_at",
        ],
        list.map((f) => [
          f.faq_id,
          f.category,
          f.question,
          f.answer,
          f.keywords,
          f.image_url,
          f.video_url,
          JSON.stringify(f.related_links ?? []),
          (f.related_faqs ?? []).join(","),
          f.is_popular ? "true" : "false",
          f.status,
          f.priority,
          f.updated_at || new Date().toISOString().slice(0, 10),
        ])
      );
      break;
    }
    case "courses": {
      const list = payload as CourseItem[];
      await overwriteTab(
        SHEET_TABS.courses,
        [
          "course_id",
          "course_name",
          "description",
          "domain",
          "level",
          "duration",
          "skills",
          "recommended_audience",
          "course_url",
          "recommendation_type",
          "important_instructions",
          "eligibility",
          "featured",
          "status",
        ],
        list.map((c) => [
          c.course_id,
          c.course_name,
          c.description,
          c.domain,
          c.level,
          c.duration,
          (c.skills ?? []).join(","),
          c.recommended_audience,
          c.course_url,
          c.recommendation_type,
          c.important_instructions,
          c.eligibility,
          c.featured ? "true" : "false",
          c.status,
        ])
      );
      break;
    }
    case "categories": {
      const list = payload as Category[];
      await overwriteTab(
        SHEET_TABS.categories,
        ["category_id", "name", "slug", "description", "icon", "sort_order", "status"],
        list.map((c) => [
          c.category_id,
          c.name,
          c.slug,
          c.description,
          c.icon,
          c.sort_order,
          c.status,
        ])
      );
      break;
    }
    case "announcements": {
      const list = payload as AnnouncementItem[];
      await overwriteTab(
        SHEET_TABS.announcements,
        [
          "announcement_id",
          "title",
          "description",
          "announcement_type",
          "cta_label",
          "cta_url",
          "start_date",
          "end_date",
          "status",
        ],
        list.map((a) => [
          a.announcement_id,
          a.title,
          a.description,
          a.announcement_type,
          a.cta_label,
          a.cta_url,
          a.start_date,
          a.end_date,
          a.status,
        ])
      );
      break;
    }
    case "supportContacts": {
      const list = payload as SupportContact[];
      await overwriteTab(
        SHEET_TABS.supportContacts,
        [
          "contact_id",
          "team_name",
          "issue_types",
          "description",
          "contact_email",
          "support_link",
          "escalation_instructions",
          "response_sla",
          "sort_order",
          "status",
        ],
        list.map((s) => [
          s.contact_id,
          s.team_name,
          (s.issue_types ?? []).join("|"),
          s.description,
          s.contact_email,
          s.support_link,
          s.escalation_instructions,
          s.response_sla,
          s.sort_order,
          s.status,
        ])
      );
      break;
    }
    case "guides": {
      const list = payload as GuideItem[];
      await overwriteTab(
        SHEET_TABS.guides,
        [
          "guide_id",
          "title",
          "slug",
          "summary",
          "estimated_minutes",
          "category",
          "steps_json",
          "status",
          "updated_at",
        ],
        list.map((g) => [
          g.guide_id,
          g.title,
          g.slug,
          g.summary,
          g.estimated_minutes,
          g.category,
          JSON.stringify(g.steps ?? []),
          g.status,
          g.updated_at || new Date().toISOString().slice(0, 10),
        ])
      );
      break;
    }
    case "onboardingSteps": {
      const list = payload as OnboardingStep[];
      await overwriteTab(
        SHEET_TABS.onboardingSteps,
        ["step_id", "step_number", "title", "helper_text", "link_label", "link_url", "status"],
        list.map((s) => [
          s.step_id,
          s.step_number,
          s.title,
          s.helper_text,
          s.link_label,
          s.link_url,
          s.status,
        ])
      );
      break;
    }
    case "resources": {
      const list = payload as ResourceItem[];
      await overwriteTab(
        SHEET_TABS.resources,
        ["resource_id", "title", "description", "resource_type", "url", "category", "status"],
        list.map((r) => [
          r.resource_id,
          r.title,
          r.description,
          r.resource_type,
          r.url,
          r.category,
          r.status,
        ])
      );
      break;
    }
    case "settings": {
      const s = payload as SiteSettings;
      await overwriteTab(
        SHEET_TABS.settings,
        [
          "site_name",
          "partner_1_name",
          "partner_1_logo_url",
          "partner_2_name",
          "partner_2_logo_url",
          "tagline",
          "primary_color",
          "secondary_color",
          "accent_color",
          "hero_heading",
          "hero_subtitle",
          "support_email",
          "support_url",
        ],
        [
          [
            s.site_name,
            s.partner_1_name,
            s.partner_1_logo_url,
            s.partner_2_name,
            s.partner_2_logo_url,
            s.tagline,
            s.primary_color,
            s.secondary_color,
            s.accent_color,
            s.hero_heading,
            s.hero_subtitle,
            s.support_email,
            s.support_url,
          ],
        ]
      );
      break;
    }
  }
}
