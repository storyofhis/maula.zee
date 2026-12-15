"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const EMAIL = "azizi.maula@gmail.com";

export function AvailabilityBadge() {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable (e.g. insecure context) — silently ignore
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={`Copy email address ${EMAIL}`}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="inline-flex rounded-full mb-8 p-1.5 sm:p-2
        bg-bg-secondary/40 dark:bg-bg-dark-muted/40
        border border-accent/30 dark:border-accent-dark/25
        backdrop-blur-md
        shadow-[0_0_24px_rgba(91,91,214,0.15)] dark:shadow-[0_0_24px_rgba(128,128,240,0.1)]
        hover:border-accent/50 dark:hover:border-accent-dark/40
        transition-colors duration-150 cursor-pointer"
    >
      <span
        className="inline-flex items-center gap-3.5 rounded-full
          px-6 py-3.5 md:px-7 md:py-4
          bg-gradient-to-r from-accent-subtle/90 via-accent-subtle/0 to-transparent
          dark:from-accent-dark/25 dark:via-accent-dark/0 dark:to-transparent
          backdrop-blur-sm"
      >
        {/* Pulsing dot */}
        <span className="relative flex h-3 w-3 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent dark:bg-accent-dark opacity-40" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-accent dark:bg-accent-dark" />
        </span>

        <span
          aria-live="polite"
          className="text-base md:text-lg font-normal tracking-tight text-ink-primary dark:text-ink-inverse leading-none select-none"
        >
          {copied ? "Email copied!" : "Currently looking for an opportunity"}
        </span>
      </span>
    </motion.button>
  );
}
