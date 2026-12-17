import type { SiteSettings } from "@/lib/types";
import { isSafeHttpUrl } from "@/lib/utils";

interface CoBrandedLogoProps {
  settings: SiteSettings;
  compact?: boolean;
}

function isSafeLogoSrc(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return isSafeHttpUrl(trimmed);
}

/**
 * Co-branded header/footer lockup displaying BOTH official Zuvy and Dell Aspire Scholar
 * logos side-by-side. Supports local /logos/* assets and external HTTPS URLs configured
 * in Google Sheets (Site_Settings) or Admin Dashboard -> Co-Branding & Logos.
 */
export function CoBrandedLogo({ settings, compact = false }: CoBrandedLogoProps) {
  const hasLogo1 = isSafeLogoSrc(settings.partner_1_logo_url);
  const hasLogo2 = isSafeLogoSrc(settings.partner_2_logo_url);

  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5">
      {/* Partner 1: Zuvy */}
      <div className="flex items-center">
        {hasLogo1 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.partner_1_logo_url}
            alt={`${settings.partner_1_name} logo`}
            className={
              compact
                ? "h-6 w-auto max-w-[96px] object-contain"
                : "h-7 sm:h-8 w-auto max-w-[115px] object-contain"
            }
          />
        ) : (
          <div className="flex items-center gap-1.5">
            <span
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg font-display text-xs font-extrabold text-white shadow-sm"
              style={{ backgroundColor: settings.accent_color }}
            >
              Z
            </span>
            <span className="font-display text-sm sm:text-base font-extrabold text-slate-900">
              {settings.partner_1_name}
            </span>
          </div>
        )}
      </div>

      {/* Co-brand Divider */}
      <span className="h-5 w-px bg-slate-200 select-none" aria-hidden="true" />

      {/* Partner 2: Dell Aspire Scholar */}
      <div className="flex items-center">
        {hasLogo2 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.partner_2_logo_url}
            alt={`${settings.partner_2_name} logo`}
            className={
              compact
                ? "h-7 w-auto max-w-[130px] object-contain"
                : "h-8 sm:h-9 w-auto max-w-[160px] object-contain"
            }
          />
        ) : (
          <div className="flex items-center gap-1.5">
            <span
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg font-display text-[11px] font-extrabold text-white shadow-sm"
              style={{ backgroundColor: settings.primary_color }}
            >
              DA
            </span>
            <span className="font-display text-xs sm:text-sm font-bold text-slate-900">
              {settings.partner_2_name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
