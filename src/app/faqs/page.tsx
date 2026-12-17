import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { FaqExplorer } from "@/components/faqs/FaqExplorer";

export const dynamic = "force-dynamic";

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const data = await getPublicHelpCenterData();

  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
            {data.settings.partner_1_name} × {data.settings.partner_2_name} Knowledge Base
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Search verified Coursera answers in English or Hinglish across all categories.
          </p>
        </div>

        <FaqExplorer
          categories={data.categories}
          faqs={data.faqs}
          initialQuery={q ?? ""}
          initialCategory={category ?? "all"}
        />
      </div>
    </SiteShell>
  );
}
