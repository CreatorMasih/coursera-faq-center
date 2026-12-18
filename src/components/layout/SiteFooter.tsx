import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { CoBrandedLogo } from "@/components/ui/CoBrandedLogo";
import { ShieldCheck } from "lucide-react";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <CoBrandedLogo settings={settings} compact />
            {settings.tagline && (
              <p className="max-w-md text-sm text-slate-600 leading-relaxed">
                {settings.tagline}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Help Center
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/faqs" className="hover:text-brand-primary transition-colors">
                  Browse FAQs
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-brand-primary transition-colors">
                  Course Recommendation Centre
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-brand-primary transition-colors">
                  Step-by-Step Guides
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-brand-primary transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Administration
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.partner_1_name} × {settings.partner_2_name} —{" "}
            {settings.site_name}.
          </p>
          <p>Content managed via Google Sheets CMS · Verified by programme administrators.</p>
        </div>
      </div>
    </footer>
  );
}
