import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { darkenHex, lightenHex } from "@/lib/utils";
import { AnnouncementBanner } from "./AnnouncementBanner";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileBottomNav } from "./MobileBottomNav";
import { SmartAssistantWidget } from "@/components/assistant/SmartAssistantWidget";

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const data = await getPublicHelpCenterData();
  const s = data.settings;

  const themeVars = {
    "--brand-primary": s.primary_color,
    "--brand-primary-dark": darkenHex(s.primary_color, 22),
    "--brand-primary-soft": lightenHex(s.primary_color),
    "--brand-secondary": s.secondary_color,
    "--brand-accent": s.accent_color,
  } as React.CSSProperties;

  return (
    <div style={themeVars} className="min-h-screen flex flex-col bg-slate-50 pb-16 md:pb-0">
      <AnnouncementBanner announcements={data.announcements} />
      <SiteHeader settings={s} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={s} />
      <MobileBottomNav />
      <SmartAssistantWidget
        brandLabel={`${s.partner_1_name} × ${s.partner_2_name}`}
      />
    </div>
  );
}
