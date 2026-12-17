"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  LifeBuoy,
  Mail,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import type { FaqItem, SupportContact } from "@/lib/types";
import { isSafeHttpUrl } from "@/lib/utils";

interface SupportTriageProps {
  brandLabel: string;
  faqs: FaqItem[];
  contacts: SupportContact[];
}

const TRIAGE_OPTIONS = [
  {
    id: "invite",
    label: "NavGurukul Email / Coursera Invite / Free Access",
    description: "No invite email, payment prompt appearing, or Chrome profile setup",
    keywords: ["account", "login", "invite", "enrol", "navgurukul"],
    targetTeam: "programme" as const,
  },
  {
    id: "mentor",
    label: "Zuvy Mentor Dashboard & Session Booking",
    description: "app.zuvy.org login, 4-part profile setup, or booking/rescheduling mentors",
    keywords: ["mentor", "zuvy", "session", "dashboard"],
    targetTeam: "programme" as const,
  },
  {
    id: "courses",
    label: "15 DAS Learning Tracks & Course Selection",
    description: "Which track or Capstone course to pick, or sequential order",
    keywords: ["track", "course", "mandatory", "guidelines"],
    targetTeam: "programme" as const,
  },
  {
    id: "tech",
    label: "Coursera Video, Quiz, Progress or Certificate Bug",
    description: "Progress stuck at 99%, lab error, or legal name on certificate",
    keywords: ["progress", "technical", "certificate", "assignment"],
    targetTeam: "coursera" as const,
  },
];

export function SupportTriage({
  brandLabel,
  faqs,
  contacts,
}: SupportTriageProps) {
  const [selectedId, setSelectedId] = useState<string>("invite");
  const selected = TRIAGE_OPTIONS.find((o) => o.id === selectedId) ?? TRIAGE_OPTIONS[0];

  const matchingFaqs = faqs
    .filter((f) => {
      const text = `${f.question} ${f.keywords} ${f.category}`.toLowerCase();
      return selected.keywords.some((k) => text.includes(k));
    })
    .slice(0, 3);

  const recommendedContact =
    selected.targetTeam === "coursera"
      ? contacts.find((c) => c.team_name.toLowerCase().includes("coursera")) ?? contacts[0]
      : contacts.find((c) => !c.team_name.toLowerCase().includes("coursera")) ?? contacts[0];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-soft">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-primary">
          <LifeBuoy className="h-4 w-4" />
          Smart Support Triage
        </div>
        <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
          What do you need help with today?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Select your issue below for instant troubleshooting steps and the exact team to contact.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {TRIAGE_OPTIONS.map((opt) => {
            const active = opt.id === selectedId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedId(opt.id)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? "border-brand-primary bg-brand-primary-soft ring-2 ring-brand-primary-soft"
                    : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                <div className="mt-1 text-xs text-slate-600">{opt.description}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2 border-t border-slate-100 pt-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Check These Quick Fixes First
            </h3>
            <div className="mt-3 space-y-2">
              {matchingFaqs.map((faq) => (
                <Link
                  key={faq.faq_id}
                  href={`/faqs/${faq.faq_id}`}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm font-medium text-slate-800 hover:border-brand-primary hover:bg-white hover:text-brand-primary transition-colors"
                >
                  <HelpCircle className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" />
                  <span>{faq.question}</span>
                </Link>
              ))}
            </div>
          </div>

          {recommendedContact && (
            <div className="rounded-2xl border border-slate-200 bg-brand-primary-soft/60 p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                  2. Best Team to Contact for This Issue
                </h3>
                <div className="mt-2 font-display text-lg font-bold text-slate-900">
                  {recommendedContact.team_name}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  {recommendedContact.description}
                </p>

                {recommendedContact.escalation_instructions && (
                  <div className="mt-3 rounded-xl bg-white/90 border border-slate-200/80 p-3 text-xs text-slate-700">
                    <strong>Before contacting:</strong>{" "}
                    {recommendedContact.escalation_instructions}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {recommendedContact.support_link && (
                  <a
                    href={recommendedContact.support_link}
                    target={recommendedContact.support_link.startsWith("http") ? "_blank" : undefined}
                    rel={
                      recommendedContact.support_link.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm ${
                      recommendedContact.support_link.includes("wa.me")
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-brand-primary hover:bg-brand-primary-dark"
                    }`}
                  >
                    {recommendedContact.support_link.includes("wa.me") ? (
                      <>
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp {recommendedContact.team_name.split("—")[0].trim()}
                      </>
                    ) : (
                      <>
                        Contact {recommendedContact.team_name}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </>
                    )}
                  </a>
                )}
                {recommendedContact.contact_email && (
                  <a
                    href={`mailto:${recommendedContact.contact_email}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {recommendedContact.contact_email}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-slate-900">
          All Support Channels — {brandLabel}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Know exactly which team handles each type of Coursera issue.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {contacts.map((contact) => (
            <div
              key={contact.contact_id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {contact.team_name}
                  </h3>
                  {contact.response_sla && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {contact.response_sla}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-600">{contact.description}</p>

                {contact.issue_types.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Handles Issues Like
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {contact.issue_types.map((issue) => (
                        <li
                          key={issue}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {contact.escalation_instructions && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <span>{contact.escalation_instructions}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                {(isSafeHttpUrl(contact.support_link) ||
                  contact.support_link?.startsWith("mailto:")) && (
                  <a
                    href={contact.support_link}
                    target={contact.support_link.startsWith("http") ? "_blank" : undefined}
                    rel={
                      contact.support_link.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                      contact.support_link.includes("wa.me")
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-brand-primary hover:bg-brand-primary-dark"
                    }`}
                  >
                    {contact.support_link.includes("wa.me") ? (
                      <>
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp Now
                      </>
                    ) : (
                      <>
                        Contact Support <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </a>
                )}
                {contact.contact_email && (
                  <a
                    href={`mailto:${contact.contact_email}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {contact.contact_email}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
