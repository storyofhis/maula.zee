"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { GlassButton } from "@/components/liquid-glass/glass-button";

const EMAIL = "azizi.maula@gmail.com";
const LABEL = "Currently looking for an opportunity";
// Invisible character that only changes the string's identity, not how it reads or looks —
// toggling it on an interval is what makes GlassSwap replay its letter-by-letter blur reveal.
const ZERO_WIDTH = "​";
const PULSE_INTERVAL_MS = 1500;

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
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (copied) return;
    const id = setInterval(() => setPulse((p) => !p), PULSE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [copied]);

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
      // Softer, slower letter-blur reveal than the rest of the UI's glass controls (--glass-letter-time/-ease).
      style={{ "--glass-letter-time": "0.7s", "--glass-letter-ease": "cubic-bezier(.16,1,.3,1)" } as CSSProperties}
    >
      <GlassButton
        size="lg"
        tint={0.35}
        icon={<PulsingDot />}
        iconPosition="start"
        onClick={handleClick}
        aria-label={`Copy email address ${EMAIL}`}
      >
        {copied ? "Email copied!" : LABEL + (pulse ? ZERO_WIDTH : "")}
      </GlassButton>
    </motion.div>
  );
}
