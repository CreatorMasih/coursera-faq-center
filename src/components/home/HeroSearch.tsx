"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Compass, HelpCircle, Search, X } from "lucide-react";
import type { CourseItem, FaqItem, GuideItem } from "@/lib/types";
import { searchFaqs } from "@/lib/search";

interface HeroSearchProps {
  faqs: FaqItem[];
  guides: GuideItem[];
  courses: CourseItem[];
}

const SUGGESTED_CHIPS = [
  "Create account",
  "Forgot password",
  "Certificate download",
  "Progress not updating",
  "Mandatory courses",
];

export function HeroSearch({ faqs, guides, courses }: HeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return { faqs: [], guides: [], courses: [] };

    const matchedFaqs = searchFaqs(faqs, q).slice(0, 4).map((m) => m.item);
    const lower = q.toLowerCase();
    const matchedGuides = guides
      .filter(
        (g) =>
          g.title.toLowerCase().includes(lower) ||
          g.summary.toLowerCase().includes(lower)
      )
      .slice(0, 2);
    const matchedCourses = courses
      .filter(
        (c) =>
          c.course_name.toLowerCase().includes(lower) ||
          c.domain.toLowerCase().includes(lower)
      )
      .slice(0, 2);

    return { faqs: matchedFaqs, guides: matchedGuides, courses: matchedCourses };
  }, [query, faqs, guides, courses]);

  const totalCount =
    results.faqs.length + results.guides.length + results.courses.length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    fetch("/api/search-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, results_count: totalCount }),
    }).catch(() => {});

    setOpen(false);
    router.push(`/faqs?q=${encodeURIComponent(q)}`);
  }

  return (
    <div ref={containerRef} className="relative mx-auto mt-7 max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder='Ask anything — e.g. "certificate download", "login nahi ho raha", "enrol"...'
          className="w-full rounded-2xl border border-slate-200/90 bg-white py-3.5 pl-12 pr-28 text-sm sm:text-base text-slate-900 shadow-card placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-4 focus:ring-brand-primary-soft"
          aria-label="Search Coursera FAQs, guides, and courses"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            className="absolute right-24 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-brand-primary px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-dark transition-colors"
        >
          Search
        </button>
      </form>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl text-left">
          {totalCount === 0 ? (
            <div className="p-5 text-center">
              <p className="text-sm font-medium text-slate-700">
                No direct matches for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try simpler keywords or visit the Support Centre to reach the right team.
              </p>
              <Link
                href="/support"
                onClick={() => setOpen(false)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
              >
                Open Smart Support Triage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {results.faqs.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    FAQs
                  </div>
                  {results.faqs.map((f) => (
                    <Link
                      key={f.faq_id}
                      href={`/faqs/${f.faq_id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-primary transition-colors"
                    >
                      <HelpCircle className="h-4 w-4 mt-0.5 shrink-0 text-brand-primary" />
                      <span className="font-medium line-clamp-2">{f.question}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results.guides.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Step-by-Step Guides
                  </div>
                  {results.guides.map((g) => (
                    <Link
                      key={g.guide_id}
                      href={`/guides/${g.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-primary transition-colors"
                    >
                      <BookOpen className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                      <span className="font-medium">{g.title}</span>
                    </Link>
                  ))}
                </div>
              )}

              {results.courses.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Courses
                  </div>
                  {results.courses.map((c) => (
                    <Link
                      key={c.course_id}
                      href="/courses"
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-primary transition-colors"
                    >
                      <Compass className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
                      <span className="font-medium">{c.course_name}</span>
                    </Link>
                  ))}
                </div>
              )}

              <div className="bg-slate-50 px-4 py-2.5 text-right">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-xs font-semibold text-brand-primary hover:underline"
                >
                  View all results for &ldquo;{query}&rdquo; →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-slate-500">Popular:</span>
        {SUGGESTED_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setQuery(chip);
              setOpen(true);
            }}
            className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
