import Fuse from "fuse.js";
import type { CourseItem, FaqItem, GuideItem, SupportContact } from "./types";

/**
 * Normalizes common Hinglish / informal student search terms into searchable synonyms
 * so queries like "passward bhul gaya", "cert download", or "login nahi ho raha" match accurately.
 */
const HINGLISH_SYNONYMS: Record<string, string[]> = {
  passward: ["password", "reset", "forgot"],
  bhul: ["forgot", "reset"],
  kaise: ["how", "steps", "guide"],
  cert: ["certificate", "pdf"],
  certi: ["certificate", "pdf"],
  mail: ["email", "invitation", "account"],
  enrol: ["enroll", "enrolment", "join"],
  enroll: ["enrol", "enrolment", "join"],
  fees: ["free", "payment", "sponsored", "enroll"],
  paisa: ["free", "payment", "sponsored"],
  nahi: ["not", "issue", "problem", "error"],
  stuck: ["progress", "updating", "sync"],
  change: ["switch", "unenroll"],
  zaruri: ["mandatory", "required", "compulsory"],
  compulsory: ["mandatory", "required"],
  konsa: ["which", "choose", "select", "recommended"],
};

export function expandQueryWithSynonyms(rawQuery: string): string {
  const cleaned = rawQuery.toLowerCase().trim();
  if (!cleaned) return "";
  const tokens = cleaned.split(/\s+/);
  const extra: string[] = [];
  for (const token of tokens) {
    const mapped = HINGLISH_SYNONYMS[token];
    if (mapped) extra.push(...mapped);
  }
  return Array.from(new Set([...tokens, ...extra])).join(" ");
}

export function searchFaqs(faqs: FaqItem[], query: string): { item: FaqItem; score: number }[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return faqs.map((item) => ({ item, score: 0 }));
  }

  const lower = trimmed.toLowerCase();

  // Direct phrase match against question or comma-separated English/Hinglish keywords
  const directPhraseMatches: { item: FaqItem; score: number }[] = [];
  for (const faq of faqs) {
    const kwList = faq.keywords
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
    if (
      faq.question.toLowerCase().includes(lower) ||
      kwList.some((kw) => kw === lower || kw.includes(lower) || lower.includes(kw))
    ) {
      directPhraseMatches.push({ item: faq, score: 0.08 });
    }
  }

  const fuse = new Fuse(faqs, {
    includeScore: true,
    threshold: 0.45,
    ignoreLocation: true,
    fieldNormWeight: 0.35,
    minMatchCharLength: 2,
    keys: [
      { name: "question", weight: 0.45 },
      { name: "keywords", weight: 0.35 },
      { name: "answer", weight: 0.15 },
      { name: "category", weight: 0.05 },
    ],
  });

  const fuseResults = fuse.search(trimmed);
  const expanded = expandQueryWithSynonyms(trimmed);
  const expandedResults =
    fuseResults.length === 0 && expanded && expanded !== lower
      ? fuse.search(expanded)
      : [];

  const merged = new Map<string, { item: FaqItem; score: number }>();
  for (const m of directPhraseMatches) {
    merged.set(m.item.faq_id, m);
  }
  for (const r of [...fuseResults, ...expandedResults]) {
    const score = r.score ?? 0.5;
    const prev = merged.get(r.item.faq_id);
    if (!prev || score < prev.score) {
      merged.set(r.item.faq_id, { item: r.item, score });
    }
  }

  return Array.from(merged.values()).sort((a, b) => a.score - b.score);
}

export interface AssistantResponse {
  matched: boolean;
  confidence: "high" | "medium" | "low";
  summary: string;
  topFaq?: FaqItem;
  relatedFaqs: FaqItem[];
  suggestedGuides: GuideItem[];
  suggestedCourses: CourseItem[];
  recommendedSupport?: SupportContact;
}

/**
 * Grounded, retrieval-only Smart FAQ Assistant (zero external AI cost, zero hallucinations).
 * Strictly retrieves from administrator-approved FAQs, Guides, Courses, and Support Contacts.
 */
export function runGroundedAssistant(params: {
  query: string;
  faqs: FaqItem[];
  guides: GuideItem[];
  courses: CourseItem[];
  supportContacts: SupportContact[];
}): AssistantResponse {
  const { query, faqs, guides, courses, supportContacts } = params;
  const trimmed = query.trim();

  const faqMatches = searchFaqs(faqs, trimmed);

  const guideFuse = new Fuse(guides, {
    includeScore: true,
    threshold: 0.45,
    ignoreLocation: true,
    keys: [
      { name: "title", weight: 0.5 },
      { name: "summary", weight: 0.3 },
      { name: "category", weight: 0.2 },
    ],
  });
  const guideMatches = guideFuse.search(trimmed).slice(0, 2).map((r) => r.item);

  const courseFuse = new Fuse(courses, {
    includeScore: true,
    threshold: 0.45,
    ignoreLocation: true,
    keys: [
      { name: "course_name", weight: 0.45 },
      { name: "domain", weight: 0.3 },
      { name: "description", weight: 0.15 },
      { name: "skills", weight: 0.1 },
    ],
  });
  const courseMatches = courseFuse.search(trimmed).slice(0, 2).map((r) => r.item);

  // Pick appropriate support contact based on query intent
  const lower = trimmed.toLowerCase();
  const isPlatformBug = /(video|bug|crash|error|stuck|progress|quiz|lab|verification|certificate pdf|password)/.test(
    lower
  );
  const recommendedSupport = isPlatformBug
    ? supportContacts.find((c) => c.team_name.toLowerCase().includes("coursera")) ?? supportContacts[0]
    : supportContacts[0];

  const topMatch = faqMatches[0];
  if (topMatch && topMatch.score <= 0.36) {
    const confidence = topMatch.score <= 0.2 ? "high" : "medium";
    return {
      matched: true,
      confidence,
      summary: `Here is the verified answer from our Help Center for "${topMatch.item.question}":`,
      topFaq: topMatch.item,
      relatedFaqs: faqMatches.slice(1, 4).map((m) => m.item),
      suggestedGuides: guideMatches,
      suggestedCourses: courseMatches,
      recommendedSupport,
    };
  }

  return {
    matched: false,
    confidence: "low",
    summary:
      "I couldn't find an exact verified answer for that question in our approved FAQs. To avoid giving inaccurate policy information, please review the closest topics below or reach out to the right support team.",
    topFaq: faqMatches[0]?.item,
    relatedFaqs: faqMatches.slice(0, 3).map((m) => m.item),
    suggestedGuides: guideMatches.length > 0 ? guideMatches : guides.slice(0, 2),
    suggestedCourses: courseMatches,
    recommendedSupport,
  };
}
