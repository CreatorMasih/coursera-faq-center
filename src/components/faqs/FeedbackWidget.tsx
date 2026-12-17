"use client";

import { useState } from "react";
import { Check, ThumbsDown, ThumbsUp } from "lucide-react";

interface FeedbackWidgetProps {
  itemType?: "faq" | "guide";
  itemId: string;
}

export function FeedbackWidget({
  itemType = "faq",
  itemId,
}: FeedbackWidgetProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function sendFeedback(helpful: boolean, extraComment = "") {
    setSubmitting(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_type: itemType,
          item_id: itemId,
          helpful,
          comment: extraComment,
        }),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-medium text-emerald-800">
        <Check className="h-4 w-4 text-emerald-600" />
        Thank you for your feedback! It helps us improve this Help Center.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-medium text-slate-600">Was this helpful?</span>
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setChoice(true);
            sendFeedback(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          Yes, helpful
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => setChoice(false)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            choice === false
              ? "border-rose-300 bg-rose-50 text-rose-700"
              : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          }`}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
          Not helpful
        </button>
      </div>

      {choice === false && (
        <div className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What was missing or unclear? (optional)"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-brand-primary focus:outline-none"
          />
          <button
            type="button"
            disabled={submitting}
            onClick={() => sendFeedback(false, comment)}
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Send Feedback
          </button>
        </div>
      )}
    </div>
  );
}
