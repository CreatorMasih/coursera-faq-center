"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Sparkles } from "lucide-react";
import type { OnboardingStep } from "@/lib/types";

const STORAGE_KEY = "coursera-onboarding-unified-v2";

export function OnboardingChecklist({ steps }: { steps: OnboardingStep[] }) {
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setCompleted(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  if (!steps || steps.length === 0) return null;

  function toggleStep(id: string) {
    setCompleted((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  const completedCount = steps.filter((s) => completed.includes(s.step_id)).length;
  const percent = Math.round((completedCount / steps.length) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-primary">
            <Sparkles className="h-3.5 w-3.5" />
            New to Coursera? Start Here
          </span>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900">
            Your {steps.length}-Step Coursera Checklist
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-semibold text-slate-700">
            {completedCount}/{steps.length} done
          </div>
          <div className="h-2.5 flex-1 sm:w-28 sm:flex-none overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-primary transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Clean, thumb-friendly list on mobile & 2-col on large screens */}
      <div className="mt-4 space-y-2.5">
        {steps.map((step) => {
          const isDone = completed.includes(step.step_id);
          const isExternal = step.link_url.startsWith("http");

          return (
            <div
              key={step.step_id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                isDone
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleStep(step.step_id)}
                className="flex items-start gap-3 text-left flex-1"
              >
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-slate-300 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                      Step {step.step_number}
                    </span>
                    <span
                      className={`text-sm font-semibold leading-snug ${
                        isDone
                          ? "text-emerald-900 line-through decoration-emerald-400"
                          : "text-slate-900"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {step.helper_text && (
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      {step.helper_text}
                    </p>
                  )}
                </div>
              </button>

              {step.link_url && (
                <div className="pl-8 sm:pl-0 shrink-0">
                  {isExternal ? (
                    <a
                      href={step.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft transition-colors"
                    >
                      {step.link_label || "Open"} <ArrowRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={step.link_url}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft transition-colors"
                    >
                      {step.link_label || "Open guide"} <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
