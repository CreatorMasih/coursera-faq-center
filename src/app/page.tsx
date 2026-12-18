import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  HelpCircle,
  LifeBuoy,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getPublicHelpCenterData } from "@/lib/sheets/repository";
import { SiteShell } from "@/components/layout/SiteShell";
import { HeroSearch } from "@/components/home/HeroSearch";
import { OnboardingChecklist } from "@/components/home/OnboardingChecklist";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { isDateActive, isSafeHttpUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicHelpCenterData();
  const s = data.settings;

  const popularFaqs = data.faqs.filter((f) => f.is_popular).slice(0, 6);
  const featuredCourses = data.courses.filter((c) => c.featured).slice(0, 3);
  const activeAnnouncements = data.announcements.filter((a) =>
    isDateActive(a.start_date, a.end_date)
  );

  const badgeColors: Record<string, string> = {
    Mandatory: "bg-rose-50 text-rose-700 border-rose-200",
    Recommended: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Optional: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const quickActions = [
    {
      href: "/guides/create-coursera-account",
      title: "Coursera Setup",
      sub: "NavGurukul email",
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600",
    },
    {
      href: "/guides/mentor-dashboard-guide",
      title: "Mentor Dashboard",
      sub: "Video & booking",
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      href: "/courses",
      title: "15 DAS Tracks",
      sub: `${data.courses.length} curated courses`,
      icon: Compass,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      href: "/support",
      title: "WhatsApp Help",
      sub: "Khalilur & Pratik",
      icon: LifeBuoy,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const headingWords = s.hero_heading.trim().split(/\s+/);
  const headingLead =
    headingWords.length > 2 ? headingWords.slice(0, -2).join(" ") + " " : "";
  const headingAccent =
    headingWords.length > 2 ? headingWords.slice(-2).join(" ") : s.hero_heading;

  return (
    <SiteShell>
      {/* Dynamic, Animated Premium Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white brand-hero-mesh">
        {/* Subtle animated background dot grid & drifting glow orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-dot-grid opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl animate-orb-drift"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl animate-float-reverse"
        />

        {/* Floating decorative glass cards on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:flex items-center gap-2.5 absolute left-8 top-16 rounded-2xl border border-white/80 bg-white/85 px-3.5 py-2.5 shadow-card backdrop-blur-md animate-float-slow"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="text-left">
            <div className="text-xs font-bold text-slate-900">100% Free Access</div>
            <div className="text-[11px] text-slate-500">Via NavGurukul Email</div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:flex items-center gap-2.5 absolute right-8 top-24 rounded-2xl border border-white/80 bg-white/85 px-3.5 py-2.5 shadow-card backdrop-blur-md animate-float-reverse"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="text-left">
            <div className="text-xs font-bold text-slate-900">15 Official Tracks</div>
            <div className="text-[11px] text-slate-500">Capstones &amp; Mentors</div>
          </div>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 py-9 sm:px-6 sm:py-16 text-center">
          {/* Live animated badge */}
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-soft backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Official {s.partner_1_name} × {s.partner_2_name} Student Support Hub
          </div>

          <h1 className="animate-fade-up mx-auto mt-4 max-w-2xl font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.15]">
            {headingLead}
            <span className="hero-gradient-text">{headingAccent}</span>
          </h1>

          <p className="animate-fade-up mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            {s.hero_subtitle}
          </p>

          <HeroSearch
            faqs={data.faqs}
            guides={data.guides}
            courses={data.courses}
          />

          {/* 4 Thumb-Friendly Quick Actions */}
          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5 text-left">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3 sm:p-4 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-brand-primary hover:shadow-card"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold text-slate-900 group-hover:text-brand-primary truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{item.sub}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
        {/* Dynamic Day-1 Checklist (Managed via Google Sheets -> Onboarding_Steps) */}
        <OnboardingChecklist steps={data.onboardingSteps} />

        {/* Featured Zuvy Mentor Dashboard & Video Walkthrough Card */}
        <section className="overflow-hidden rounded-2xl border border-indigo-200/80 bg-white shadow-soft">
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 border border-indigo-100">
                <PlayCircle className="h-3.5 w-3.5" />
                Zuvy Mentor Dashboard — Official Guide
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
                Book 1-on-1 Mentor Sessions on Zuvy
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Watch this quick walkthrough to log in to <strong>app.zuvy.org</strong>, complete
                your 4-section student profile, and book or reschedule mentor sessions.
              </p>
              <div className="flex items-start gap-2 rounded-xl bg-amber-50/90 border border-amber-200/80 p-3 text-xs text-amber-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>Important:</strong> Always log in to both <strong>Coursera</strong> and{" "}
                  <strong>Zuvy Mentor Dashboard</strong> using your official{" "}
                  <strong>NavGurukul email ID</strong> (not your personal Gmail).
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href="https://app.zuvy.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-dark transition-colors"
                >
                  Open app.zuvy.org <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/guides/mentor-dashboard-guide"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Full Step-by-Step Guide <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
                <iframe
                  src="https://www.youtube.com/embed/qRc8f11theE"
                  title="Zuvy Mentor Dashboard Walkthrough Video"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>

        {/* Most Asked Questions — Clean Stacked Cards on Mobile */}
        <section>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900">
                Most Asked Questions
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                Tap any question to read the full verified answer.
              </p>
            </div>
            <Link
              href="/faqs"
              className="shrink-0 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-primary hover:underline"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {popularFaqs.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No popular FAQs published yet.
            </div>
          ) : (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100">
              {popularFaqs.map((faq) => (
                <Link
                  key={faq.faq_id}
                  href={`/faqs/${faq.faq_id}`}
                  className="group flex items-center justify-between gap-3 p-4 sm:px-5 sm:py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <HelpCircle className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" />
                    <span className="text-sm sm:text-base font-semibold text-slate-800 group-hover:text-brand-primary leading-snug">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:translate-x-0.5 group-hover:text-brand-primary transition-all" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Browse by Topic — Compact 2-col Mobile Grid */}
        <section>
          <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900">
            Browse by Topic
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Pick a topic to see related questions and guides.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 sm:gap-3.5">
            {data.categories.map((cat) => {
              const count = data.faqs.filter((f) => f.category === cat.slug).length;
              return (
                <Link
                  key={cat.category_id}
                  href={`/faqs?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-primary hover:shadow-card"
                >
                  <div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
                      <CategoryIcon name={cat.icon} className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <h3 className="mt-2.5 font-display text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      {cat.name}
                    </h3>
                  </div>
                  <div className="mt-2 text-[11px] font-medium text-slate-400 group-hover:text-brand-primary">
                    {count} {count === 1 ? "FAQ" : "FAQs"} →
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recommended Courses Preview */}
        {featuredCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900">
                  Recommended Courses
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                  Verified Coursera courses curated for your learning journey.
                </p>
              </div>
              <Link
                href="/courses"
                className="shrink-0 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-primary hover:underline"
              >
                All courses <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 grid gap-3.5 md:grid-cols-2">
              {featuredCourses.map((course) => (
                <div
                  key={course.course_id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          badgeColors[course.recommendation_type] ?? badgeColors.Optional
                        }`}
                      >
                        {course.recommendation_type}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{course.level}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-base font-bold text-slate-900">
                      {course.course_name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 line-clamp-2">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {course.duration || "Self-paced"}
                    </span>
                    {isSafeHttpUrl(course.course_url) ? (
                      <a
                        href={course.course_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline"
                      >
                        Open on Coursera <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <Link href="/courses" className="font-semibold text-brand-primary">
                        Details →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Latest Announcements */}
        {activeAnnouncements.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-primary" />
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                Latest Announcements
              </h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {activeAnnouncements.slice(0, 3).map((ann) => (
                <div
                  key={ann.announcement_id}
                  className="rounded-xl bg-slate-50 p-3.5 border border-slate-100"
                >
                  <div className="text-sm font-bold text-slate-900">{ann.title}</div>
                  {ann.description && (
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {ann.description}
                    </p>
                  )}
                  {ann.cta_url && ann.cta_label && (
                    <Link
                      href={ann.cta_url}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                    >
                      {ann.cta_label} <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Simple Need Help Banner */}
        <section className="rounded-2xl border border-slate-200 brand-gradient p-5 sm:p-7 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Still stuck with a Coursera issue?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Answer 1 quick question in our Support Centre to reach the exact right team.
              </p>
            </div>
            <Link
              href="/support"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-dark transition-colors"
            >
              <LifeBuoy className="h-4 w-4" />
              Get Support
            </Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
