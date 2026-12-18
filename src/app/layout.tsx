import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
  "https://coursera-faq-center.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Coursera Student Help Center | Zuvy × Dell Aspire Scholar",
    template: "%s | Coursera Student Help Center",
  },
  description:
    "Your one-stop guide to Coursera setup, 15 DAS learning tracks, Zuvy Mentor Dashboard, and direct student support.",
  openGraph: {
    type: "website",
    siteName: "Coursera Student Help Center",
    title: "Coursera Student Help Center | Zuvy × Dell Aspire Scholar",
    description:
      "Everything you need to know about Coursera — NavGurukul email setup, 15 DAS tracks, Mentor Dashboard & student support.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Coursera Student Help Center | Zuvy × Dell Aspire Scholar",
    description:
      "Everything you need to know about Coursera — NavGurukul email setup, 15 DAS tracks, Mentor Dashboard & student support.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen font-sans flex flex-col">{children}</body>
    </html>
  );
}
