import { z } from "zod";

export const PublishStatusSchema = z.enum(["published", "draft"]);
export type PublishStatus = z.infer<typeof PublishStatusSchema>;

export const RelatedLinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
});
export type RelatedLink = z.infer<typeof RelatedLinkSchema>;

export const SiteSettingsSchema = z.object({
  site_name: z.string().min(1).default("Coursera Student Help Center"),
  partner_1_name: z.string().min(1).default("Zuvy"),
  partner_1_logo_url: z.string().default(""),
  partner_2_name: z.string().min(1).default("Dell Aspire Scholar"),
  partner_2_logo_url: z.string().default(""),
  tagline: z
    .string()
    .default("Official Coursera learning guide & support hub for Zuvy × Dell Aspire Scholar students."),
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#0076ce"),
  secondary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#0f172a"),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#4f46e5"),
  hero_heading: z.string().default("Everything You Need to Know About Coursera."),
  hero_subtitle: z
    .string()
    .default("Your one-stop guide to learning, courses and student support."),
  support_email: z.string().default("support@zuvy.org"),
  support_url: z.string().default("mailto:support@zuvy.org?subject=Coursera%20Student%20Support"),
});
export type SiteSettings = z.infer<typeof SiteSettingsSchema>;

export const CategorySchema = z.object({
  category_id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().default(""),
  icon: z.string().default("HelpCircle"),
  sort_order: z.coerce.number().default(0),
  status: PublishStatusSchema.default("published"),
});
export type Category = z.infer<typeof CategorySchema>;

export const FaqSchema = z.object({
  faq_id: z.string().min(1),
  category: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  keywords: z.string().default(""),
  image_url: z.string().default(""),
  video_url: z.string().default(""),
  related_links: z.array(RelatedLinkSchema).default([]),
  related_faqs: z.array(z.string()).default([]),
  is_popular: z.boolean().default(false),
  status: PublishStatusSchema.default("published"),
  priority: z.coerce.number().default(50),
  updated_at: z.string().default(""),
});
export type FaqItem = z.infer<typeof FaqSchema>;

export const RecommendationTypeSchema = z.enum([
  "Mandatory",
  "Recommended",
  "Optional",
]);
export type RecommendationType = z.infer<typeof RecommendationTypeSchema>;

export const CourseLevelSchema = z.enum([
  "Beginner",
  "Intermediate",
  "Advanced",
  "All Levels",
]);
export type CourseLevel = z.infer<typeof CourseLevelSchema>;

export const CourseSchema = z.object({
  course_id: z.string().min(1),
  course_name: z.string().min(1),
  description: z.string().default(""),
  domain: z.string().min(1),
  level: CourseLevelSchema.default("Beginner"),
  duration: z.string().default(""),
  skills: z.array(z.string()).default([]),
  recommended_audience: z.string().default(""),
  course_url: z.string().default(""),
  recommendation_type: RecommendationTypeSchema.default("Recommended"),
  important_instructions: z.string().default(""),
  eligibility: z.string().default(""),
  featured: z.boolean().default(false),
  status: PublishStatusSchema.default("published"),
});
export type CourseItem = z.infer<typeof CourseSchema>;

export const GuideStepSchema = z.object({
  step_number: z.coerce.number(),
  title: z.string().min(1),
  instruction: z.string().min(1),
  image_url: z.string().default(""),
  video_url: z.string().default(""),
  note: z.string().default(""),
  external_url: z.string().default(""),
});
export type GuideStep = z.infer<typeof GuideStepSchema>;

export const GuideSchema = z.object({
  guide_id: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  summary: z.string().default(""),
  estimated_minutes: z.coerce.number().default(5),
  category: z.string().default("getting-started"),
  steps: z.array(GuideStepSchema).default([]),
  status: PublishStatusSchema.default("published"),
  updated_at: z.string().default(""),
});
export type GuideItem = z.infer<typeof GuideSchema>;

export const OnboardingStepSchema = z.object({
  step_id: z.string().min(1),
  step_number: z.coerce.number().default(1),
  title: z.string().min(1),
  helper_text: z.string().default(""),
  link_label: z.string().default("Open guide"),
  link_url: z.string().default("/guides"),
  status: PublishStatusSchema.default("published"),
});
export type OnboardingStep = z.infer<typeof OnboardingStepSchema>;

export const ResourceSchema = z.object({
  resource_id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
  resource_type: z.enum(["Guide", "Document", "Video", "Link"]).default("Link"),
  url: z.string().default(""),
  category: z.string().default("getting-started"),
  status: PublishStatusSchema.default("published"),
});
export type ResourceItem = z.infer<typeof ResourceSchema>;

export const AnnouncementTypeSchema = z.enum([
  "info",
  "warning",
  "deadline",
  "update",
]);
export type AnnouncementType = z.infer<typeof AnnouncementTypeSchema>;

export const AnnouncementSchema = z.object({
  announcement_id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
  announcement_type: AnnouncementTypeSchema.default("info"),
  cta_label: z.string().default(""),
  cta_url: z.string().default(""),
  start_date: z.string().default(""),
  end_date: z.string().default(""),
  status: PublishStatusSchema.default("published"),
});
export type AnnouncementItem = z.infer<typeof AnnouncementSchema>;

export const SupportContactSchema = z.object({
  contact_id: z.string().min(1),
  team_name: z.string().min(1),
  issue_types: z.array(z.string()).default([]),
  description: z.string().default(""),
  contact_email: z.string().default(""),
  support_link: z.string().default(""),
  escalation_instructions: z.string().default(""),
  response_sla: z.string().default(""),
  sort_order: z.coerce.number().default(0),
  status: PublishStatusSchema.default("published"),
});
export type SupportContact = z.infer<typeof SupportContactSchema>;

export const FeedbackSchema = z.object({
  feedback_id: z.string().min(1),
  item_type: z.enum(["faq", "guide", "assistant"]).default("faq"),
  item_id: z.string().min(1),
  helpful: z.boolean(),
  comment: z.string().default(""),
  created_at: z.string(),
});
export type FeedbackItem = z.infer<typeof FeedbackSchema>;

export const SearchLogSchema = z.object({
  log_id: z.string().min(1),
  query: z.string().min(1),
  results_count: z.coerce.number().default(0),
  created_at: z.string(),
});
export type SearchLog = z.infer<typeof SearchLogSchema>;

export interface HelpCenterData {
  mode: "google-sheets" | "demo";
  lastSyncedAt: string;
  settings: SiteSettings;
  categories: Category[];
  faqs: FaqItem[];
  courses: CourseItem[];
  guides: GuideItem[];
  onboardingSteps: OnboardingStep[];
  resources: ResourceItem[];
  announcements: AnnouncementItem[];
  supportContacts: SupportContact[];
  feedback: FeedbackItem[];
  searchLogs: SearchLog[];
}

export type AdminRole = "SUPER_ADMIN" | "ADMIN" | "EDITOR";

export type ResourceKey =
  | "faqs"
  | "courses"
  | "categories"
  | "announcements"
  | "supportContacts"
  | "guides"
  | "onboardingSteps"
  | "resources"
  | "settings";
