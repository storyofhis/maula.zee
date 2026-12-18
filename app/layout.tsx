import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/navbar/navbar";
import TabBar from "@/components/navbar/tab-bar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { PageTransition } from "@/components/providers/page-transition";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://maulazizi.com";
const FULL_NAME = "Maula Azizi";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${FULL_NAME} — Software Engineer & Researcher`,
    template: `%s — ${FULL_NAME}`,
  },
  description: "Maula Azizi (Maula Izza Azizi) is a software engineer and researcher who builds at the intersection of design and systems.",
  keywords: ["Maula Azizi", "Maula Izza Azizi", "Azizi Maula", "Maula", "software engineer", "iOS engineer"],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: FULL_NAME,
    title: `${FULL_NAME} — Software Engineer & Researcher`,
    description: "Portfolio of software engineer and researcher Maula Azizi.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${FULL_NAME} — Software Engineer & Researcher`,
    description: "Portfolio of software engineer and researcher Maula Azizi.",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: FULL_NAME,
  alternateName: ["Maula Izza Azizi", "Azizi Maula", "Zee"],
  url: SITE_URL,
  image: `${SITE_URL}/me.webp`,
  jobTitle: "Software Engineer",
  sameAs: ["https://github.com/storyofhis", "https://linkedin.com/in/mauladev"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body
        className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 pt-14 pb-[calc(96px+env(safe-area-inset-bottom))] sm:pb-0">
            <PageTransition>{children}</PageTransition>
          </main>
          <TabBar />
        </ThemeProvider>
      </body>
    </html>
  );
}
