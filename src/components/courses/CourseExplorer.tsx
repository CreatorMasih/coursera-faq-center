"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Clock,
  Compass,
  ExternalLink,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { CourseItem, RecommendationType } from "@/lib/types";
import { isSafeHttpUrl } from "@/lib/utils";

interface CourseExplorerProps {
  courses: CourseItem[];
  programmeName: string;
}

const BADGE_STYLES: Record<RecommendationType, string> = {
  Mandatory: "bg-rose-50 text-rose-700 border-rose-200",
  Recommended: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Optional: "bg-slate-100 text-slate-700 border-slate-200",
};

export function CourseExplorer({ courses, programmeName }: CourseExplorerProps) {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("all");
  const [level, setLevel] = useState("all");
  const [recType, setRecType] = useState("all");

  const domains = useMemo(
    () => Array.from(new Set(courses.map((c) => c.domain).filter(Boolean))).sort(),
    [courses]
  );

  const levels = ["Beginner", "Intermediate", "Advanced", "All Levels"];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (domain !== "all" && c.domain !== domain) return false;
      if (level !== "all" && c.level !== level) return false;
      if (recType !== "all" && c.recommendation_type !== recType) return false;
      if (!q) return true;
      return (
        c.course_name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [courses, query, domain, level, recType]);

  return (
    <div className="space-y-6">
      {/* Legend explaining Recommendation Labels */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 flex flex-wrap items-center gap-x-6 gap-y-2 shadow-soft">
        <span className="font-semibold text-slate-800">Status Guide:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <strong>Mandatory</strong> — Required by verified programme policy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          <strong>Recommended</strong> — Strongly suggested for core skills
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-400" />
          <strong>Optional</strong> — Extra self-paced exploration
        </span>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-soft grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses or skills..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm focus:border-brand-primary focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          aria-label="Filter by domain"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-brand-primary focus:bg-white focus:outline-none"
        >
          <option value="all">All Domains</option>
          {domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Filter by difficulty level"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-brand-primary focus:bg-white focus:outline-none"
        >
          <option value="all">All Difficulty Levels</option>
          {levels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          value={recType}
          onChange={(e) => setRecType(e.target.value)}
          aria-label="Filter by recommendation status"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-brand-primary focus:bg-white focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Mandatory">Mandatory</option>
          <option value="Recommended">Recommended</option>
          <option value="Optional">Optional</option>
        </select>
      </div>

      {/* Course Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Compass className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
            No matching courses found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {courses.length === 0
              ? `The ${programmeName} team hasn't published courses yet. Check back soon!`
              : "Try adjusting your domain, difficulty, or status filters."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((course) => (
            <article
              key={course.course_id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        BADGE_STYLES[course.recommendation_type]
                      }`}
                    >
                      {course.recommendation_type}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {course.domain}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {course.level}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900">
                  {course.course_name}
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {course.description}
                </p>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>
                      <strong>Duration:</strong> {course.duration || "Self-paced"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      <strong>For:</strong> {course.recommended_audience || "All learners"}
                    </span>
                  </div>
                </div>

                {/* Skills */}
                {course.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {course.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        <Sparkles className="h-2.5 w-2.5 text-brand-primary" />
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Important Instructions */}
                {course.important_instructions && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <span className="font-semibold">Important: </span>
                      {course.important_instructions}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                {course.eligibility ? (
                  <span className="text-xs text-slate-500">
                    Eligibility: <strong className="text-slate-700">{course.eligibility}</strong>
                  </span>
                ) : (
                  <span />
                )}

                {isSafeHttpUrl(course.course_url) ? (
                  <a
                    href={course.course_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-primary-dark transition-colors"
                  >
                    Open on Coursera
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">Course link pending</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
