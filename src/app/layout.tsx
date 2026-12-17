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

export const metadata: Metadata = {
  title: {
    default: "Coursera Student Help Center | Zuvy & Dell Aspire Scholar",
    template: "%s | Coursera Student Help Center",
  },
  description:
    "Your one-stop guide to Coursera learning, recommended courses, step-by-step student guides, and support for Zuvy and Dell Aspire Scholar.",
  openGraph: {
    type: "website",
    title: "Coursera Student Help Center",
    description:
      "Everything you need to know about Coursera — FAQs, guides, course recommendations, and student support.",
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
