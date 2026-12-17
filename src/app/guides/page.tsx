import Link from "next/link";
import { ArrowRight, BookOpen, Clock, ExternalLink, FileText } from "lucide-react";
import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { isSafeHttpUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function GuidesPage() {
  const data = await getPublicHelpCenterData();

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
            Visual Walkthroughs
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Step-by-Step Student Guides
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Clear, printable walkthroughs covering everything from creating your Coursera account to
            downloading your verified certificate.
          </p>

          {data.guides.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No student guides published yet. Add guides in the Guides tab of Google Sheets.
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.guides.map((guide, idx) => (
                <Link
                  key={guide.guide_id}
                  href={`/guides/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-primary hover:shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-soft px-2.5 py-0.5 font-semibold text-brand-primary">
                        <BookOpen className="h-3.5 w-3.5" />
                        Guide {idx + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {guide.estimated_minutes} min
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold text-slate-900 group-hover:text-brand-primary transition-colors">
                      {guide.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {guide.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold">
                    <span className="text-slate-500">
                      {guide.steps.length} {guide.steps.length === 1 ? "step" : "steps"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-brand-primary">
                      Read guide{" "}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {data.resources.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Additional Resources &amp; Official Links
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.resources.map((res) => (
                <div
                  key={res.resource_id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {res.resource_type}
                      </span>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {res.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{res.description}</p>
                    </div>
                  </div>
                  {isSafeHttpUrl(res.url) && (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft"
                    >
                      Open <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
