import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, ExternalLink, LifeBuoy } from "lucide-react";
import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { FeedbackWidget } from "@/components/faqs/FeedbackWidget";
import { ShareButtons } from "@/components/faqs/ShareButtons";
import { formatDate, getEmbedVideoUrl, isSafeHttpUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getPublicHelpCenterData();
  const faq = data.faqs.find((f) => f.faq_id === id);
  if (!faq) return {};

  const plainExcerpt = faq.answer.replace(/[#*_>`\-\[\]]/g, "").slice(0, 155);
  return {
    title: faq.question,
    description: plainExcerpt,
    openGraph: {
      title: `${faq.question} | ${data.settings.partner_1_name} × ${data.settings.partner_2_name}`,
      description: plainExcerpt,
      type: "article",
    },
  };
}

export default async function FaqDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getPublicHelpCenterData();
  const faq = data.faqs.find((f) => f.faq_id === id);
  if (!faq) notFound();

  const category = data.categories.find((c) => c.slug === faq.category);
  const relatedFaqs = data.faqs
    .filter(
      (f) =>
        f.faq_id !== faq.faq_id &&
        (faq.related_faqs.includes(f.faq_id) || f.category === faq.category)
    )
    .slice(0, 4);

  const embedUrl = getEmbedVideoUrl(faq.video_url);

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/faqs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all FAQs
        </Link>

        <article className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="space-y-3 border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <Link
                  href={`/faqs?category=${category.slug}`}
                  className="rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary hover:opacity-80"
                >
                  {category.name}
                </Link>
              )}
              {faq.updated_at && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Updated {formatDate(faq.updated_at)}
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {faq.question}
            </h1>

            <div className="pt-1">
              <ShareButtons path={`/faqs/${faq.faq_id}`} title={faq.question} />
            </div>
          </div>

          <MarkdownRenderer content={faq.answer} />

          {isSafeHttpUrl(faq.image_url) && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={faq.image_url}
                alt={faq.question}
                className="max-h-[480px] w-full object-contain"
              />
            </div>
          )}

          {embedUrl && (
            <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <iframe src={embedUrl} title={faq.question} className="h-full w-full" allowFullScreen />
            </div>
          )}

          {faq.related_links.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Official Links &amp; Resources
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft"
                    >
                      {link.label}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-5">
            <FeedbackWidget itemType="faq" itemId={faq.faq_id} />
          </div>
        </article>

        {relatedFaqs.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Related Questions
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {relatedFaqs.map((rel) => (
                <Link
                  key={rel.faq_id}
                  href={`/faqs/${rel.faq_id}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-800 hover:border-brand-primary hover:text-brand-primary transition-colors"
                >
                  {rel.question}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <LifeBuoy className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-slate-900">Still have questions?</div>
              <p className="text-xs text-slate-600">
                Use our Support Centre to find the right contact team and escalation instructions.
              </p>
            </div>
          </div>
          <Link
            href="/support"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark"
          >
            Go to Support Centre
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
