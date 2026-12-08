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

export const metadata: Metadata = {
  title: "Zee, Engineer & Researcher",
  description: "Portfolio of a software engineer who builds at the intersection of design and systems.",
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
