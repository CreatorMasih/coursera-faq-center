# Coursera Student Help Center — Zuvy × Dell Aspire Scholar

A single, unified, co-branded **Coursera Student Help Center** for **Zuvy × Dell Aspire Scholar** students, built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Auth.js v5**, and a **dual-mode Google Sheets CMS**.

## Student Portal Routes

- `/` — Co-Branded Homepage (Hero Search, Day-1 Onboarding Checklist, Popular FAQs, Categories, Courses Preview, Guides, Announcements, Support CTA)
- `/faqs` & `/faqs/[id]` — Interactive FAQ Explorer (English + Hinglish search, shareable WhatsApp deep links)
- `/courses` — Course Recommendation Centre (Domain, Difficulty, Mandatory/Recommended/Optional filters)
- `/guides` & `/guides/[slug]` — Printable Step-by-Step Student Guides
- `/support` — Smart Support Triage & Contact Directory
- `/admin` — Role-Based Admin Dashboard (Google OAuth + Local Dev Credentials)

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
