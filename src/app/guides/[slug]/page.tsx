import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock, ExternalLink, Info } from "lucide-react";
import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { FeedbackWidget } from "@/components/faqs/FeedbackWidget";
import { ShareButtons } from "@/components/faqs/ShareButtons";
import { PrintGuideButton } from "@/components/guides/PrintGuideButton";
import { getEmbedVideoUrl, isSafeHttpUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicHelpCenterData();
  const guide = data.guides.find((g) => g.slug === slug);
  if (!guide) return {};
  return { title: guide.title, description: guide.summary };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicHelpCenterData();
  const guide = data.guides.find((g) => g.slug === slug);
  if (!guide) notFound();

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/guides"
          className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all guides
        </Link>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft">
          <div className="border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
                <Clock className="h-3.5 w-3.5" />
                {guide.estimated_minutes} min read · {guide.steps.length} steps
              </span>
              <div className="flex flex-wrap items-center gap-2 no-print">
                <ShareButtons path={`/guides/${guide.slug}`} title={guide.title} />
                <PrintGuideButton />
              </div>
            </div>

            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {guide.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">{guide.summary}</p>
          </div>

          <ol className="mt-8 space-y-6">
            {guide.steps
              .slice()
              .sort((a, b) => a.step_number - b.step_number)
              .map((step) => {
                const embedUrl = getEmbedVideoUrl(step.video_url);
                return (
                  <li
                    key={step.step_number}
                    className="print-break-avoid relative rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 sm:p-6"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white shadow-sm">
                        {step.step_number}
                      </span>
                      <div className="flex-1 space-y-3">
                        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                          {step.title}
                        </h2>

                        <MarkdownRenderer content={step.instruction} />

                        {isSafeHttpUrl(step.image_url) && (
                          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={step.image_url}
                              alt={step.title}
                              className="max-h-96 w-full object-contain"
                            />
                          </div>
                        )}

                        {embedUrl && (
                          <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                            <iframe
                              src={embedUrl}
                              title={step.title}
                              className="h-full w-full"
                              allowFullScreen
                            />
                          </div>
                        )}

                        {step.note && (
                          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                            <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                            <span>
                              <strong>Note:</strong> {step.note}
                            </span>
                          </div>
                        )}

                        {isSafeHttpUrl(step.external_url) && (
                          <a
                            href={step.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
                          >
                            Open related link <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
          </ol>

          <div className="mt-8 border-t border-slate-100 pt-6 no-print">
            <FeedbackWidget itemType="guide" itemId={guide.guide_id} />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
