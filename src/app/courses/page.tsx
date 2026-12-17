import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { CourseExplorer } from "@/components/courses/CourseExplorer";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const data = await getPublicHelpCenterData();
  const brandLabel = `${data.settings.partner_1_name} × ${data.settings.partner_2_name}`;

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
            {brandLabel} Course Discovery
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Course Recommendation Centre
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Explore administrator-verified Coursera courses. Filter by domain, difficulty level,
            or recommendation status.
          </p>
        </div>

        <CourseExplorer courses={data.courses} programmeName={brandLabel} />
      </div>
    </SiteShell>
  );
}
