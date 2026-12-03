import { Mail } from "lucide-react";
import HomeHero from "@/components/home/home-hero";
import AboutExperience from "@/components/about/about-experience";
import FloatingScene from "@/components/background/floating-scene";

export default function Home() {
  return (
    <div className="min-h-[calc(100dvh-3.5rem)] flex flex-col">
      <FloatingScene />
      <div className="max-w-[1120px] mx-auto px-6 w-full flex-1">
        <HomeHero />
      </div>

      <footer className="py-6 bg-bg-primary dark:bg-bg-dark border-t border-black/[0.07] dark:border-white/[0.04]">
        <div className="max-w-[1120px] mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div>
              <p className="font-mono text-mono-sm font-medium text-ink-primary dark:text-ink-inverse mb-1">
                zee.dev
              </p>
              <p className="text-body-sm text-ink-secondary dark:text-ink-tertiary">
                &copy; 2026. Crafted with precision.
              </p>
            </div>

            <div className="flex gap-4">
              <a
                href="mailto:azizi.maula@gmail.com"
                aria-label="Email"
                className="inline-flex items-center justify-center size-11 text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
