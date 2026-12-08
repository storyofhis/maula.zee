"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Mail } from "lucide-react";
import { AvailabilityBadge } from "@/components/home/availability-badge";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/social-icons";
// import ContactGlobe from "@/components/about/contact-globe";

export default function HomeHero() {
  return (
    <section className="pt-12 pb-8 md:pt-24 md:pb-12">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
      <motion.div
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-[580px]"
      >
        <AvailabilityBadge />

        <h1 className="font-display text-display-xl leading-[1.1] tracking-tight text-ink-primary dark:text-ink-inverse mb-4 text-balance">
          I&apos;m Zi.
        </h1>

        <p className="text-body-lg text-ink-secondary dark:text-ink-tertiary max-w-[560px] mb-10 leading-relaxed">
          A Software / Product Engineer who works on complex, distributed systems, not
          polished interfaces. I care less about how it looks and more about whether it
          holds up when real traffic hits it.
        </p>

        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2.5 border border-black/10 dark:border-white/12 bg-white/60 dark:bg-white/[0.04] text-ink-primary dark:text-ink-inverse pl-4 pr-2 py-2 rounded-xl text-body-sm font-medium hover:border-black/20 dark:hover:border-white/25 transition-colors duration-150 group"
          >
            What I&apos;ve Shipped
            <span className="inline-flex items-center justify-center size-6 rounded-full bg-bg-secondary dark:bg-bg-dark-muted group-hover:bg-accent/15 dark:group-hover:bg-accent-dark/15 transition-colors duration-150">
              <ArrowDown size={13} />
            </span>
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center border border-black/10 dark:border-white/12 bg-white/60 dark:bg-white/[0.04] text-ink-primary dark:text-ink-inverse px-4 py-2 rounded-xl text-body-sm font-medium hover:border-black/20 dark:hover:border-white/25 transition-colors duration-150"
          >
            More about me
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="mailto:azizi.maula@gmail.com"
            aria-label="Email"
            className="inline-flex items-center justify-center size-11 text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
          >
            <Mail size={16} />
          </a>
          <a
            href="https://github.com/storyofhis"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex items-center justify-center size-11 text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
          >
            <GitHubIcon size={16} />
          </a>
          <a
            href="https://linkedin.com/in/mauladev"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex items-center justify-center size-11 text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
          >
            <LinkedInIcon size={16} />
          </a>
        </div>
      </motion.div>
      {/* <div className="shrink-0 w-full max-w-[320px]">
        <ContactGlobe />
      </div> */}
      </div>
    </section>
  );
}
