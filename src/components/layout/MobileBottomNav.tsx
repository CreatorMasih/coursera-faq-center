"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Compass, HelpCircle, Home, LifeBuoy } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/faqs", label: "FAQs", icon: HelpCircle, exact: false },
  { href: "/courses", label: "Courses", icon: Compass, exact: false },
  { href: "/guides", label: "Guides", icon: BookOpen, exact: false },
  { href: "/support", label: "Help", icon: LifeBuoy, exact: false },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
                active ? "text-brand-primary" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-brand-primary-soft" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
