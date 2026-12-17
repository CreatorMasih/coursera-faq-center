import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { SupportTriage } from "@/components/support/SupportTriage";

export const dynamic = "force-dynamic";

export default async function SupportPage() {
  const data = await getPublicHelpCenterData();
  const brandLabel = `${data.settings.partner_1_name} × ${data.settings.partner_2_name}`;

  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
            {brandLabel} Student Support
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Support Centre
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Not sure whether to contact the {brandLabel} team or Coursera Learner Support?
            Follow the quick triage below for the fastest resolution.
          </p>
        </div>

        <SupportTriage
          brandLabel={brandLabel}
          faqs={data.faqs}
          contacts={data.supportContacts}
        />
      </div>
    </SiteShell>
  );
}
