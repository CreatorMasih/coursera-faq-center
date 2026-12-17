"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ExternalLink,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { Category, FaqItem } from "@/lib/types";
import { searchFaqs } from "@/lib/search";
import { getEmbedVideoUrl, isSafeHttpUrl } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { FeedbackWidget } from "./FeedbackWidget";
import { ShareButtons } from "./ShareButtons";

interface FaqExplorerProps {
  categories: Category[];
  faqs: FaqItem[];
  initialQuery?: string;
  initialCategory?: string;
}

export function FaqExplorer({
  categories,
  faqs,
  initialQuery = "",
  initialCategory = "all",
}: FaqExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "all");
  const [openIds, setOpenIds] = useState<string[]>(() =>
    faqs[0] ? [faqs[0].faq_id] : []
  );

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) return;
    const timer = setTimeout(() => {
      const count = searchFaqs(faqs, q).length;
      fetch("/api/search-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, results_count: count }),
      }).catch(() => {});
    }, 1200);
    return () => clearTimeout(timer);
  }, [query, faqs]);

  const filteredFaqs = useMemo(() => {
    let base = faqs;
    if (selectedCategory !== "all") {
      base = base.filter((f) => f.category === selectedCategory);
    }
    if (!query.trim()) return base;
    return searchFaqs(base, query).map((m) => m.item);
  }, [faqs, selectedCategory, query]);

  const faqById = useMemo(() => {
    const map = new Map<string, FaqItem>();
    faqs.forEach((f) => map.set(f.faq_id, f));
    return map;
  }, [faqs]);

  const categoryBySlug = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.slug, c));
    return map;
  }, [categories]);

  function toggleFaq(id: string) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-soft space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search FAQs in English or Hinglish (e.g. "passward", "certificate", "enrol")...'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary-soft"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "bg-brand-primary text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            All Categories ({faqs.length})
          </button>

          {categories.map((cat) => {
            const count = faqs.filter((f) => f.category === cat.slug).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.category_id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand-primary text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
                <span>{cat.name}</span>
                <span className={active ? "text-white/80" : "text-slate-400"}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong className="text-slate-800">{filteredFaqs.length}</strong>{" "}
          {filteredFaqs.length === 1 ? "question" : "questions"}
          {query.trim() ? ` matching "${query.trim()}"` : ""}
        </span>
        {(query || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="font-semibold text-brand-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredFaqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <HelpCircle className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
            No matching FAQs found
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Try different keywords, clear your category filter, or reach out through our Smart Support Triage.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Show all FAQs
            </button>
            <Link
              href="/support"
              className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark"
            >
              Contact Support
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.faq_id);
            const embedUrl = getEmbedVideoUrl(faq.video_url);
            const cat = categoryBySlug.get(faq.category);
            const relatedItems = faq.related_faqs
              .map((id) => faqById.get(id))
              .filter((x): x is FaqItem => Boolean(x));

            return (
              <article
                key={faq.faq_id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition-shadow hover:shadow-card"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.faq_id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {cat && (
                        <span className="inline-flex items-center rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                          {cat.name}
                        </span>
                      )}
                      {faq.is_popular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          <Sparkles className="h-3 w-3" /> Popular
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {faq.question}
                    </h3>
                  </div>

                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform mt-1 ${
                      isOpen ? "rotate-180 text-brand-primary" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 px-5 pb-5 pt-4 space-y-5">
                    <MarkdownRenderer content={faq.answer} />

                    {isSafeHttpUrl(faq.image_url) && (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={faq.image_url}
                          alt={faq.question}
                          className="max-h-96 w-full object-contain"
                        />
                      </div>
                    )}

                    {embedUrl && (
                      <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                        <iframe
                          src={embedUrl}
                          title={faq.question}
                          className="h-full w-full"
                          allowFullScreen
                        />
                      </div>
                    )}

                    {faq.related_links.length > 0 && (
                      <div className="rounded-xl bg-slate-50 p-3.5 space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Helpful Resources
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {faq.related_links
                            .filter((l) => isSafeHttpUrl(l.url))
                            .map((link) => (
                              <a
                                key={link.url}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft transition-colors"
                              >
                                {link.label}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                        </div>
                      </div>
                    )}

                    {relatedItems.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Related Questions
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {relatedItems.map((rel) => (
                            <Link
                              key={rel.faq_id}
                              href={`/faqs/${rel.faq_id}`}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-primary hover:text-brand-primary transition-colors"
                            >
                              {rel.question}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <FeedbackWidget itemType="faq" itemId={faq.faq_id} />
                      <div className="flex flex-wrap items-center gap-2">
                        <ShareButtons path={`/faqs/${faq.faq_id}`} title={faq.question} />
                        <Link
                          href={`/faqs/${faq.faq_id}`}
                          className="text-xs font-semibold text-slate-500 hover:text-brand-primary px-2 py-1"
                        >
                          Open page →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
