"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, CalendarClock, Info, Sparkles, X } from "lucide-react";
import type { AnnouncementItem } from "@/lib/types";
import { isDateActive } from "@/lib/utils";

export function AnnouncementBanner({
  announcements,
}: {
  announcements: AnnouncementItem[];
}) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const active = announcements.filter(
    (a) =>
      a.status === "published" &&
      isDateActive(a.start_date, a.end_date) &&
      !dismissedIds.includes(a.announcement_id)
  );

  if (active.length === 0) return null;

  const top = active[0];

  const styles: Record<AnnouncementItem["announcement_type"], string> = {
    info: "bg-brand-primary-soft border-brand-primary/20 text-slate-800",
    update: "bg-emerald-50 border-emerald-200 text-emerald-950",
    warning: "bg-amber-50 border-amber-200 text-amber-950",
    deadline: "bg-rose-50 border-rose-200 text-rose-950",
  };

  const Icon =
    top.announcement_type === "deadline"
      ? CalendarClock
      : top.announcement_type === "warning"
      ? AlertTriangle
      : top.announcement_type === "update"
      ? Sparkles
      : Info;

  return (
    <div className={`border-b ${styles[top.announcement_type]} no-print`}>
      <div className="mx-auto flex max-w-6xl items-start sm:items-center justify-between gap-3 px-4 py-2.5 sm:px-6 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0 text-brand-primary" />
          <div>
            <span className="font-semibold">{top.title}</span>
            {top.description && (
              <span className="hidden sm:inline text-slate-600"> — {top.description}</span>
            )}
            {top.cta_url && top.cta_label && (
              <Link
                href={top.cta_url}
                className="ml-2 inline-flex items-center font-semibold text-brand-primary underline underline-offset-2 hover:opacity-80"
              >
                {top.cta_label} →
              </Link>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissedIds((prev) => [...prev, top.announcement_id])}
          className="rounded-md p-1 text-slate-500 hover:bg-black/5 hover:text-slate-800"
          aria-label="Dismiss announcement"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
