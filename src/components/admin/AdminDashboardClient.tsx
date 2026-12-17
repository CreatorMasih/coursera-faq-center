"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  Compass,
  Database,
  ExternalLink,
  Eye,
  FolderKanban,
  HelpCircle,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Palette,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type {
  AdminRole,
  AnnouncementItem,
  Category,
  CourseItem,
  FaqItem,
  HelpCenterData,
  OnboardingStep,
  ResourceKey,
  SiteSettings,
  SupportContact,
} from "@/lib/types";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { CoBrandedLogo } from "@/components/ui/CoBrandedLogo";
import { slugify } from "@/lib/utils";

type TabId =
  | "overview"
  | "faqs"
  | "steps"
  | "courses"
  | "categories"
  | "announcements"
  | "support"
  | "branding"
  | "insights";

interface AdminDashboardClientProps {
  initialData: HelpCenterData;
  adminEmail: string;
  adminRole: AdminRole;
}

export function AdminDashboardClient({
  initialData,
  adminEmail,
  adminRole,
}: AdminDashboardClientProps) {
  const [data, setData] = useState<HelpCenterData>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [previewFaq, setPreviewFaq] = useState(false);
  const [editingStep, setEditingStep] = useState<OnboardingStep | null>(null);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState<AnnouncementItem | null>(null);
  const [editingContact, setEditingContact] = useState<SupportContact | null>(null);
  const [brandingForm, setBrandingForm] = useState<SiteSettings>(initialData.settings);

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }

  async function saveResource(resource: ResourceKey, items: unknown, successMsg: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/${resource}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const body = await res.json();
      if (!res.ok) {
        showToast("err", body.error || "Could not save changes.");
        return false;
      }
      setData(body.data);
      if (body.data?.settings) setBrandingForm(body.data.settings);
      showToast("ok", successMsg);
      return true;
    } catch {
      showToast("err", "Network error while saving.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSyncSheets() {
    setSyncing(true);
    try {
      const res = await fetch("/api/revalidate", { method: "POST" });
      if (!res.ok) {
        showToast("err", "Sync failed.");
        return;
      }
      const allRes = await fetch("/api/admin/all");
      if (allRes.ok) {
        const payload = await allRes.json();
        setData(payload.data);
        if (payload.data?.settings) setBrandingForm(payload.data.settings);
      }
      showToast("ok", "Synchronized with latest content source!");
    } catch {
      showToast("err", "Could not reach sync endpoint.");
    } finally {
      setSyncing(false);
    }
  }

  const stats = useMemo(() => {
    const publishedFaqs = data.faqs.filter((f) => f.status === "published").length;
    const draftFaqs = data.faqs.length - publishedFaqs;
    const helpfulCount = data.feedback.filter((f) => f.helpful).length;
    const helpfulPct =
      data.feedback.length > 0
        ? Math.round((helpfulCount / data.feedback.length) * 100)
        : 100;

    const queryCounts = new Map<string, { query: string; count: number; lastResults: number }>();
    for (const log of data.searchLogs) {
      const key = log.query.trim().toLowerCase();
      const prev = queryCounts.get(key);
      if (prev) {
        prev.count += 1;
        prev.lastResults = log.results_count;
      } else {
        queryCounts.set(key, {
          query: log.query.trim(),
          count: 1,
          lastResults: log.results_count,
        });
      }
    }
    const allQueries = Array.from(queryCounts.values()).sort((a, b) => b.count - a.count);
    const zeroResultQueries = allQueries.filter((q) => q.lastResults === 0);

    return {
      publishedFaqs,
      draftFaqs,
      helpfulPct,
      popularQueries: allQueries.slice(0, 10),
      zeroResultQueries: zeroResultQueries.slice(0, 10),
    };
  }, [data]);

  const tabs: { id: TabId; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "faqs", label: `FAQs (${data.faqs.length})`, icon: HelpCircle },
    { id: "steps", label: `Day-1 Steps (${data.onboardingSteps.length})`, icon: BookOpen },
    { id: "courses", label: `Courses (${data.courses.length})`, icon: Compass },
    { id: "categories", label: `Categories (${data.categories.length})`, icon: FolderKanban },
    { id: "announcements", label: `Announcements (${data.announcements.length})`, icon: Bell },
    { id: "support", label: `Support (${data.supportContacts.length})`, icon: LifeBuoy },
    { id: "branding", label: "Co-Branding & Logos", icon: Palette },
    { id: "insights", label: "Feedback & Search", icon: MessageSquare },
  ];

  function startNewFaqFromQuery(queryText = "") {
    setEditingFaq({
      faq_id: `faq-${Date.now()}`,
      category: data.categories[0]?.slug ?? "getting-started",
      question: queryText,
      answer: "",
      keywords: queryText,
      image_url: "",
      video_url: "",
      related_links: [],
      related_faqs: [],
      is_popular: false,
      status: "draft",
      priority: data.faqs.length + 1,
      updated_at: new Date().toISOString().slice(0, 10),
    });
    setPreviewFaq(false);
    setActiveTab("faqs");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  Zuvy × Dell Aspire — Admin Dashboard
                </h1>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  {adminRole}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2">
                <span>{adminEmail}</span>
                <span>·</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    data.mode === "google-sheets" ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {data.mode === "google-sheets" ? "Live Google Sheets" : "Demo Mode (Local Store)"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              View Student Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleSyncSheets}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync Sheets"}
            </button>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6 gap-1 py-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold shadow-lg ${
              toast.type === "ok" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
            }`}
          >
            {toast.type === "ok" && <Check className="h-4 w-4" />}
            {toast.text}
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Published FAQs"
                value={stats.publishedFaqs}
                sub={`${stats.draftFaqs} drafts hidden from students`}
                icon={HelpCircle}
              />
              <StatCard
                label="Curated Courses"
                value={data.courses.length}
                sub={`${data.guides.length} step-by-step guides`}
                icon={Compass}
              />
              <StatCard
                label="Student Helpfulness"
                value={`${stats.helpfulPct}%`}
                sub={`${data.feedback.length} feedback responses`}
                icon={ThumbsUp}
              />
              <StatCard
                label="Zero-Result Searches"
                value={stats.zeroResultQueries.length}
                sub="Questions needing new FAQs"
                icon={BookOpen}
              />
            </div>

            {data.mode === "demo" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs sm:text-sm text-amber-950">
                <div className="font-bold">Running in Demo Mode (Local Writable Store)</div>
                <p className="mt-1 text-amber-900">
                  All edits you make here save immediately to <code>data/demo-store.json</code> and
                  appear live on the student Help Center (<code>/</code>). To connect Google Sheets,
                  add <code>GOOGLE_SHEET_ID</code>, <code>GOOGLE_SERVICE_ACCOUNT_EMAIL</code>, and{" "}
                  <code>GOOGLE_PRIVATE_KEY</code> in <code>.env.local</code> using the templates in{" "}
                  <code>google-sheets-template/</code>.
                </p>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Popular Student Searches
                </h2>
                {stats.popularQueries.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No search logs recorded yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 text-xs">
                    {stats.popularQueries.map((q) => (
                      <li key={q.query} className="flex items-center justify-between py-2.5">
                        <span className="font-medium text-slate-800">&ldquo;{q.query}&rdquo;</span>
                        <span className="text-slate-500">
                          {q.count}× · {q.lastResults} matches
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Unanswered / Zero-Result Queries
                </h2>
                {stats.zeroResultQueries.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Great news — no unanswered searches recorded yet!
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 text-xs">
                    {stats.zeroResultQueries.map((q) => (
                      <li key={q.query} className="flex items-center justify-between gap-2 py-2.5">
                        <span className="font-medium text-rose-700">&ldquo;{q.query}&rdquo;</span>
                        <button
                          type="button"
                          onClick={() => startNewFaqFromQuery(q.query)}
                          className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          + Turn into FAQ Draft
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* FAQS TAB */}
        {activeTab === "faqs" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Manage FAQs</h2>
                <p className="text-xs text-slate-500">
                  Add Markdown answers, English &amp; Hinglish search keywords, images, and videos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startNewFaqFromQuery("")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" /> New FAQ
              </button>
            </div>

            {editingFaq && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {data.faqs.some((f) => f.faq_id === editingFaq.faq_id)
                      ? "Edit FAQ"
                      : "Create New FAQ"}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewFaq((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {previewFaq ? "Edit Mode" : "Live Preview"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingFaq(null)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {previewFaq ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      Preview · {editingFaq.category} · {editingFaq.status}
                    </span>
                    <h4 className="font-display text-lg font-bold text-slate-900">
                      {editingFaq.question || "(No question entered)"}
                    </h4>
                    <MarkdownRenderer content={editingFaq.answer || "*No answer written yet.*"} />
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">Question</label>
                      <input
                        type="text"
                        value={editingFaq.question}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, question: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Category</label>
                      <select
                        value={editingFaq.category}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, category: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        {data.categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Status</label>
                      <select
                        value={editingFaq.status}
                        onChange={(e) =>
                          setEditingFaq({
                            ...editingFaq,
                            status: e.target.value as "published" | "draft",
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft (Hidden)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Answer (Markdown supported)
                      </label>
                      <textarea
                        rows={6}
                        value={editingFaq.answer}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, answer: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Search Keywords (English &amp; Hinglish, comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editingFaq.keywords}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, keywords: e.target.value })
                        }
                        placeholder="e.g. passward, login nahi ho raha, reset password"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Image URL (optional)</label>
                      <input
                        type="url"
                        value={editingFaq.image_url}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, image_url: e.target.value })
                        }
                        placeholder="https://..."
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Video URL (YouTube / Loom, optional)
                      </label>
                      <input
                        type="url"
                        value={editingFaq.video_url}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, video_url: e.target.value })
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editingFaq.is_popular}
                        onChange={(e) =>
                          setEditingFaq({ ...editingFaq, is_popular: e.target.checked })
                        }
                      />
                      Show in Popular Questions on Homepage
                    </label>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={saving || !editingFaq.question.trim() || !editingFaq.answer.trim()}
                    onClick={async () => {
                      const updatedFaq = {
                        ...editingFaq,
                        updated_at: new Date().toISOString().slice(0, 10),
                      };
                      const exists = data.faqs.some((f) => f.faq_id === updatedFaq.faq_id);
                      const nextList = exists
                        ? data.faqs.map((f) => (f.faq_id === updatedFaq.faq_id ? updatedFaq : f))
                        : [updatedFaq, ...data.faqs];
                      const ok = await saveResource("faqs", nextList, "FAQ saved & synced!");
                      if (ok) setEditingFaq(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save FAQ"}
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.faqs.map((faq) => (
                <div
                  key={faq.faq_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          faq.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {faq.status}
                      </span>
                      <span className="text-[11px] text-slate-400">{faq.category}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{faq.question}</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFaq(faq);
                        setPreviewFaq(false);
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextList = data.faqs.filter((f) => f.faq_id !== faq.faq_id);
                        await saveResource("faqs", nextList, "FAQ deleted.");
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete FAQ"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DAY-1 ONBOARDING STEPS TAB */}
        {activeTab === "steps" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Day-1 Onboarding Steps (Synced with Google Sheets)
                </h2>
                <p className="text-xs text-slate-500">
                  Edit, add, reorder, or hide the checklist steps shown on the student homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingStep({
                    step_id: `step-${Date.now()}`,
                    step_number: data.onboardingSteps.length + 1,
                    title: "",
                    helper_text: "",
                    link_label: "Open guide",
                    link_url: "/guides",
                    status: "published",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" /> Add Step
              </button>
            </div>

            {editingStep && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Step Number</label>
                  <input
                    type="number"
                    value={editingStep.step_number}
                    onChange={(e) =>
                      setEditingStep({ ...editingStep, step_number: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={editingStep.status}
                    onChange={(e) =>
                      setEditingStep({
                        ...editingStep,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Step Title</label>
                  <input
                    type="text"
                    value={editingStep.title}
                    onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Short Helper Text</label>
                  <input
                    type="text"
                    value={editingStep.helper_text}
                    onChange={(e) =>
                      setEditingStep({ ...editingStep, helper_text: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Link Label</label>
                  <input
                    type="text"
                    value={editingStep.link_label}
                    onChange={(e) =>
                      setEditingStep({ ...editingStep, link_label: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Link URL (/guides/... or https://...)</label>
                  <input
                    type="text"
                    value={editingStep.link_url}
                    onChange={(e) =>
                      setEditingStep({ ...editingStep, link_url: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingStep(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving || !editingStep.title.trim()}
                    onClick={async () => {
                      const exists = data.onboardingSteps.some(
                        (s) => s.step_id === editingStep.step_id
                      );
                      const nextList = (
                        exists
                          ? data.onboardingSteps.map((s) =>
                              s.step_id === editingStep.step_id ? editingStep : s
                            )
                          : [...data.onboardingSteps, editingStep]
                      ).sort((a, b) => a.step_number - b.step_number);
                      const ok = await saveResource(
                        "onboardingSteps",
                        nextList,
                        "Onboarding step saved!"
                      );
                      if (ok) setEditingStep(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Step
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.onboardingSteps.map((step) => (
                <div key={step.step_id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Step {step.step_number}: {step.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {step.helper_text} ·{" "}
                      <span className="text-indigo-600">{step.link_url}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingStep(step)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextList = data.onboardingSteps.filter(
                          (x) => x.step_id !== step.step_id
                        );
                        await saveResource("onboardingSteps", nextList, "Step removed.");
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-rose-600"
                      aria-label="Delete step"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COURSES TAB */}
        {activeTab === "courses" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Manage Courses</h2>
                <p className="text-xs text-slate-500">
                  Only mark a course as <strong>Mandatory</strong> when verified by official programme guidelines.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingCourse({
                    course_id: `course-${Date.now()}`,
                    course_name: "",
                    description: "",
                    domain: "",
                    level: "Beginner",
                    duration: "",
                    skills: [],
                    recommended_audience: "",
                    course_url: "https://www.coursera.org/",
                    recommendation_type: "Recommended",
                    important_instructions: "",
                    eligibility: "",
                    featured: true,
                    status: "published",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" /> Add Course
              </button>
            </div>

            {editingCourse && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">Course Details</h3>
                  <button
                    type="button"
                    onClick={() => setEditingCourse(null)}
                    className="text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Course Name</label>
                    <input
                      type="text"
                      value={editingCourse.course_name}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, course_name: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Domain</label>
                    <input
                      type="text"
                      value={editingCourse.domain}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, domain: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Difficulty Level</label>
                    <select
                      value={editingCourse.level}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          level: e.target.value as CourseItem["level"],
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="All Levels">All Levels</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Recommendation Status</label>
                    <select
                      value={editingCourse.recommendation_type}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          recommendation_type: e.target.value as CourseItem["recommendation_type"],
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="Recommended">Recommended</option>
                      <option value="Optional">Optional</option>
                      <option value="Mandatory">Mandatory</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Estimated Duration</label>
                    <input
                      type="text"
                      value={editingCourse.duration}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, duration: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Coursera URL</label>
                    <input
                      type="url"
                      value={editingCourse.course_url}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, course_url: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Description</label>
                    <textarea
                      rows={3}
                      value={editingCourse.description}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={editingCourse.skills.join(", ")}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          skills: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Important Instructions</label>
                    <input
                      type="text"
                      value={editingCourse.important_instructions}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          important_instructions: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving || !editingCourse.course_name.trim() || !editingCourse.domain.trim()}
                    onClick={async () => {
                      const exists = data.courses.some(
                        (c) => c.course_id === editingCourse.course_id
                      );
                      const nextList = exists
                        ? data.courses.map((c) =>
                            c.course_id === editingCourse.course_id ? editingCourse : c
                          )
                        : [editingCourse, ...data.courses];
                      const ok = await saveResource("courses", nextList, "Course saved!");
                      if (ok) setEditingCourse(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Course
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.courses.map((c) => (
                <div key={c.course_id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        {c.recommendation_type}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {c.domain} · {c.level}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{c.course_name}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingCourse(c)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextList = data.courses.filter((x) => x.course_id !== c.course_id);
                        await saveResource("courses", nextList, "Course deleted.");
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-rose-600"
                      aria-label="Delete course"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === "categories" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Manage Categories</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingCategory({
                    category_id: `cat-${Date.now()}`,
                    name: "",
                    slug: "",
                    description: "",
                    icon: "HelpCircle",
                    sort_order: data.categories.length + 1,
                    status: "published",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> New Category
              </button>
            </div>

            {editingCategory && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Name</label>
                  <input
                    type="text"
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        name: e.target.value,
                        slug: slugify(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={editingCategory.sort_order}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Description</label>
                  <input
                    type="text"
                    value={editingCategory.description}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving || !editingCategory.name.trim()}
                    onClick={async () => {
                      const exists = data.categories.some(
                        (c) => c.category_id === editingCategory.category_id
                      );
                      const nextList = exists
                        ? data.categories.map((c) =>
                            c.category_id === editingCategory.category_id ? editingCategory : c
                          )
                        : [...data.categories, editingCategory];
                      const ok = await saveResource("categories", nextList, "Category saved!");
                      if (ok) setEditingCategory(null);
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Category
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.categories.map((cat) => (
                <div key={cat.category_id} className="flex items-center justify-between p-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {cat.sort_order}. {cat.name}
                    </div>
                    <div className="text-xs text-slate-500">{cat.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingCategory(cat)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANNOUNCEMENTS TAB */}
        {activeTab === "announcements" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Publish Announcements</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingAnnouncement({
                    announcement_id: `ann-${Date.now()}`,
                    title: "",
                    description: "",
                    announcement_type: "info",
                    cta_label: "",
                    cta_url: "",
                    start_date: "",
                    end_date: "",
                    status: "published",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> New Announcement
              </button>
            </div>

            {editingAnnouncement && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Title</label>
                  <input
                    type="text"
                    value={editingAnnouncement.title}
                    onChange={(e) =>
                      setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Banner Type</label>
                  <select
                    value={editingAnnouncement.announcement_type}
                    onChange={(e) =>
                      setEditingAnnouncement({
                        ...editingAnnouncement,
                        announcement_type: e.target.value as AnnouncementItem["announcement_type"],
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="info">Info</option>
                    <option value="update">Update</option>
                    <option value="warning">Warning</option>
                    <option value="deadline">Deadline</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={editingAnnouncement.status}
                    onChange={(e) =>
                      setEditingAnnouncement({
                        ...editingAnnouncement,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Description</label>
                  <textarea
                    rows={2}
                    value={editingAnnouncement.description}
                    onChange={(e) =>
                      setEditingAnnouncement({
                        ...editingAnnouncement,
                        description: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Start Date (optional)</label>
                  <input
                    type="date"
                    value={editingAnnouncement.start_date}
                    onChange={(e) =>
                      setEditingAnnouncement({ ...editingAnnouncement, start_date: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">End Date (optional)</label>
                  <input
                    type="date"
                    value={editingAnnouncement.end_date}
                    onChange={(e) =>
                      setEditingAnnouncement({ ...editingAnnouncement, end_date: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingAnnouncement(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving || !editingAnnouncement.title.trim()}
                    onClick={async () => {
                      const exists = data.announcements.some(
                        (a) => a.announcement_id === editingAnnouncement.announcement_id
                      );
                      const nextList = exists
                        ? data.announcements.map((a) =>
                            a.announcement_id === editingAnnouncement.announcement_id
                              ? editingAnnouncement
                              : a
                          )
                        : [editingAnnouncement, ...data.announcements];
                      const ok = await saveResource(
                        "announcements",
                        nextList,
                        "Announcement published!"
                      );
                      if (ok) setEditingAnnouncement(null);
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Announcement
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.announcements.map((a) => (
                <div key={a.announcement_id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                      {a.announcement_type}
                    </span>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500">{a.description}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingAnnouncement(a)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextList = data.announcements.filter(
                          (x) => x.announcement_id !== a.announcement_id
                        );
                        await saveResource("announcements", nextList, "Announcement removed.");
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUPPORT CONTACTS TAB */}
        {activeTab === "support" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Manage Support Contacts</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingContact({
                    contact_id: `sup-${Date.now()}`,
                    team_name: "",
                    issue_types: [],
                    description: "",
                    contact_email: "",
                    support_link: "",
                    escalation_instructions: "",
                    response_sla: "",
                    sort_order: data.supportContacts.length + 1,
                    status: "published",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Add Contact Team
              </button>
            </div>

            {editingContact && (
              <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-card grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Team Name</label>
                  <input
                    type="text"
                    value={editingContact.team_name}
                    onChange={(e) =>
                      setEditingContact({ ...editingContact, team_name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Contact Email</label>
                  <input
                    type="email"
                    value={editingContact.contact_email}
                    onChange={(e) =>
                      setEditingContact({ ...editingContact, contact_email: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Support Link (URL or mailto:)</label>
                  <input
                    type="text"
                    value={editingContact.support_link}
                    onChange={(e) =>
                      setEditingContact({ ...editingContact, support_link: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Escalation Instructions</label>
                  <textarea
                    rows={2}
                    value={editingContact.escalation_instructions}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        escalation_instructions: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingContact(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving || !editingContact.team_name.trim()}
                    onClick={async () => {
                      const exists = data.supportContacts.some(
                        (s) => s.contact_id === editingContact.contact_id
                      );
                      const nextList = exists
                        ? data.supportContacts.map((s) =>
                            s.contact_id === editingContact.contact_id ? editingContact : s
                          )
                        : [...data.supportContacts, editingContact];
                      const ok = await saveResource(
                        "supportContacts",
                        nextList,
                        "Support contact saved!"
                      );
                      if (ok) setEditingContact(null);
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Contact
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {data.supportContacts.map((s) => (
                <div key={s.contact_id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{s.team_name}</div>
                    <div className="text-xs text-slate-500">
                      {s.contact_email || s.support_link}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingContact(s)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CO-BRANDING & LOGOS TAB */}
        {activeTab === "branding" && (
          <div className="max-w-3xl space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Co-Branding &amp; Replaceable Logo Slots (Zuvy × Dell Aspire Scholar)
              </h2>
              <p className="text-xs text-slate-500">
                Paste the official Zuvy and Dell Aspire Scholar logo URLs below — both appear
                together in the Help Center header and footer.
              </p>
            </div>

            {/* Live Header Preview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Live Co-Branded Header Preview
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <CoBrandedLogo settings={brandingForm} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Partner 1 Name
                  </label>
                  <input
                    type="text"
                    value={brandingForm.partner_1_name}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, partner_1_name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Partner 1 Logo URL (Zuvy)
                  </label>
                  <input
                    type="url"
                    value={brandingForm.partner_1_logo_url}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, partner_1_logo_url: e.target.value })
                    }
                    placeholder="https://... (leave blank for monogram)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Partner 2 Name
                  </label>
                  <input
                    type="text"
                    value={brandingForm.partner_2_name}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, partner_2_name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Partner 2 Logo URL (Dell Aspire Scholar)
                  </label>
                  <input
                    type="url"
                    value={brandingForm.partner_2_logo_url}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, partner_2_logo_url: e.target.value })
                    }
                    placeholder="https://... (leave blank for monogram)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Primary Colour</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={brandingForm.primary_color}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, primary_color: e.target.value })
                      }
                      className="h-9 w-11 rounded border border-slate-200"
                    />
                    <input
                      type="text"
                      value={brandingForm.primary_color}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, primary_color: e.target.value })
                      }
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Accent Colour</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={brandingForm.accent_color}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, accent_color: e.target.value })
                      }
                      className="h-9 w-11 rounded border border-slate-200"
                    />
                    <input
                      type="text"
                      value={brandingForm.accent_color}
                      onChange={(e) =>
                        setBrandingForm({ ...brandingForm, accent_color: e.target.value })
                      }
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Hero Heading</label>
                  <input
                    type="text"
                    value={brandingForm.hero_heading}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, hero_heading: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Hero Subtitle</label>
                  <input
                    type="text"
                    value={brandingForm.hero_subtitle}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, hero_subtitle: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveResource("settings", brandingForm, "Co-branding & logos updated!")
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Co-Branding Settings
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INSIGHTS TAB */}
        {activeTab === "insights" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Student Feedback ({data.feedback.length})
              </h2>
              <div className="mt-3 divide-y divide-slate-100 text-xs max-h-[500px] overflow-y-auto">
                {data.feedback.map((fb) => (
                  <div key={fb.feedback_id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          fb.helpful
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {fb.helpful ? "Helpful" : "Not Helpful"}
                      </span>
                      <span className="text-slate-400">
                        {fb.item_type} · {fb.item_id}
                      </span>
                    </div>
                    {fb.comment && <p className="text-slate-700">&ldquo;{fb.comment}&rdquo;</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Search Queries ({data.searchLogs.length})
              </h2>
              <div className="mt-3 divide-y divide-slate-100 text-xs max-h-[500px] overflow-y-auto">
                {data.searchLogs.map((log) => (
                  <div key={log.log_id} className="flex items-center justify-between py-2.5">
                    <span className="font-semibold text-slate-800">&ldquo;{log.query}&rdquo;</span>
                    <span
                      className={`font-semibold ${
                        log.results_count === 0 ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {log.results_count} results
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: typeof BarChart3;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        <Icon className="h-4 w-4 text-indigo-600" />
      </div>
      <div className="mt-2 font-display text-2xl font-extrabold text-slate-900">{value}</div>
      <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
    </div>
  );
}
