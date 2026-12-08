import type { Metadata } from "next";
import { Inter, Newsreader, Geist_Mono, Playwrite_ID } from "next/font/google";
import Navbar from "@/components/navbar/navbar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["300", "400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playwriteID = Playwrite_ID({
  variable: "--font-playwrite-id",
  weight: "400",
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
    images: ["/me.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${FULL_NAME} — Software Engineer & Researcher`,
    description: "Portfolio of software engineer and researcher Maula Azizi.",
    images: ["/me.webp"],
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
        className={`${inter.variable} ${newsreader.variable} ${geistMono.variable} ${playwriteID.variable} h-full antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 pt-14">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
