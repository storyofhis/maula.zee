"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GlassButton } from "@/components/liquid-glass/glass-button";

const EMAIL = "azizi.maula@gmail.com";

function PulsingDot() {
  return (
    <span className="relative flex h-3 w-3 shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent dark:bg-accent-dark opacity-40" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-accent dark:bg-accent-dark" />
    </span>
  );
}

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
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mb-8"
    >
      <GlassButton
        size="xl"
        tint={0.35}
        icon={<PulsingDot />}
        iconPosition="start"
        onClick={handleClick}
        aria-label={`Copy email address ${EMAIL}`}
      >
        {copied ? "Email copied!" : "Currently looking for an opportunity"}
      </GlassButton>
    </motion.div>
  );
}
