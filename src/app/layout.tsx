import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/env";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JKExamHub 2026 — JKSSB, JKBOPEE, JKPSC/JKAS, High Court & J&K Exams Portal",
    template: "%s | JKExamHub",
  },
  description:
    "Unified Jammu & Kashmir exam preparation portal: JKSSB, JKBOPEE, JKPSC/JKAS, J&K High Court, Kashmir & Jammu University notifications, post-wise syllabuses, PDF study notes, previous papers & mock tests.",
  keywords: [
    "JKSSB syllabus 2026",
    "JKSSB notifications",
    "JKBOPEE admissions 2026",
    "JKPSC JKAS syllabus",
    "J&K High Court recruitment",
    "Kashmir University notifications",
    "SKUAST admissions",
    "J&K exam study material PDF",
  ],
  authors: [{ name: "JKExamHub Editorial Desk" }],
  creator: "JKExamHub",
  publisher: "JKExamHub",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "JKExamHub",
    title: "JKExamHub 2026 — J&K Jobs, Admissions, Syllabuses & Study Hub",
    description:
      "Verified official notifications, post-wise syllabuses, downloadable study PDFs & interactive mock tests for JKSSB, JKBOPEE, JKPSC/JKAS, J&K High Court & Universities.",
    images: [
      {
        url: "/api/og?title=JKExamHub%202026%20%E2%80%94%20Every%20J%26K%20Exam%20Verified&board=JKSSB%20%C2%B7%20JKBOPEE%20%C2%B7%20JKPSC%20%C2%B7%20HIGH%20COURT",
        width: 1200,
        height: 630,
        alt: "JKExamHub 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JKExamHub 2026 — J&K Jobs, Syllabuses & Study Portal",
    description:
      "All J&K exam notifications, official PDFs, syllabuses & mock tests across JKSSB, JKBOPEE, JKPSC/JKAS, High Court & Universities.",
  },
  other: {
    "geo.region": "IN-JK",
    "geo.placename": "Jammu and Kashmir",
  },
  appleWebApp: {
    capable: true,
    title: "JKExamHub",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('jk_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] bg-crafted-canvas selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
