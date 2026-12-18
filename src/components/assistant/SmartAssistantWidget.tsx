"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  LifeBuoy,
  MessageCircleQuestion,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { AssistantResponse } from "@/lib/search";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

const QUICK_PROMPTS = [
  "How do I create my Coursera account?",
  "How do I download my certificate?",
  "My course progress is not updating",
  "Is it mandatory to complete recommended courses?",
];

export function SmartAssistantWidget({ brandLabel }: { brandLabel: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [result, setResult] = useState<AssistantResponse | null>(null);

  async function askAssistant(questionText: string) {
    const trimmed = questionText.trim();
    if (trimmed.length < 2) return;
    setLoading(true);
    setError(null);
    setLastQuery(trimmed);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not fetch an answer right now.");
      } else {
        setResult(data as AssistantResponse);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    askAssistant(input);
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 no-print md:bottom-6 md:right-6">
      {open ? (
        <div className="flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] sm:w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-brand-primary px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">
                  Smart FAQ Assistant
                </div>
                <div className="text-[11px] text-white/80">
                  Verified {brandLabel} answers only
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
            {!result && !loading && (
              <div className="space-y-3">
                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-3.5 text-xs sm:text-sm text-slate-700 shadow-sm">
                  Hi! Ask me anything about Coursera or the Zuvy Mentor Dashboard. I only search{" "}
                  <strong className="text-slate-900">administrator-approved FAQs and guides</strong>{" "}
                  so you never get wrong policy advice.
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Try asking
                  </div>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setInput(q);
                        askAssistant(q);
                      }}
                      className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lastQuery && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-primary px-3.5 py-2 text-xs sm:text-sm text-white">
                  {lastQuery}
                </div>
              </div>
            )}

            {loading && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 animate-pulse">
                Searching verified FAQs and student guides...
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            {result && !loading && (
              <div className="space-y-3">
                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-3.5 shadow-sm space-y-2.5">
                  <p className="text-xs font-medium text-slate-500">{result.summary}</p>

                  {result.matched && result.topFaq && (
                    <div className="border-t border-slate-100 pt-2.5">
                      <h4 className="text-sm font-bold text-slate-900">
                        {result.topFaq.question}
                      </h4>
                      <div className="mt-2 text-xs">
                        <MarkdownRenderer content={result.topFaq.answer} className="prose-xs" />
                      </div>
                      <Link
                        href={`/faqs/${result.topFaq.faq_id}`}
                        onClick={() => setOpen(false)}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Open full FAQ &amp; share link <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>

                {result.relatedFaqs.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Related Verified FAQs
                    </div>
                    {result.relatedFaqs.map((faq) => (
                      <Link
                        key={faq.faq_id}
                        href={`/faqs/${faq.faq_id}`}
                        onClick={() => setOpen(false)}
                        className="block rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-primary"
                      >
                        • {faq.question}
                      </Link>
                    ))}
                  </div>
                )}

                {result.suggestedGuides.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Step-by-Step Guides
                    </div>
                    {result.suggestedGuides.map((g) => (
                      <Link
                        key={g.guide_id}
                        href={`/guides/${g.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        <BookOpen className="h-3.5 w-3.5 shrink-0" />
                        {g.title}
                      </Link>
                    ))}
                  </div>
                )}

                {result.recommendedSupport && (
                  <div className="rounded-xl border border-slate-200 bg-brand-primary-soft/60 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <LifeBuoy className="h-3.5 w-3.5 text-brand-primary" />
                      Still need help?
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Recommended contact:{" "}
                      <strong>{result.recommendedSupport.team_name}</strong>
                    </p>
                    <Link
                      href="/support"
                      onClick={() => setOpen(false)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                    >
                      Go to Support Centre <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your Coursera question..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 2}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-white shadow-sm hover:bg-brand-primary-dark disabled:opacity-50 transition-colors"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-brand-primary-dark transition-all hover:scale-[1.02]"
          aria-label="Open Smart FAQ Assistant"
        >
          <MessageCircleQuestion className="h-5 w-5" />
          <span className="hidden sm:inline">Ask FAQ Assistant</span>
        </button>
      )}
    </div>
  );
}
