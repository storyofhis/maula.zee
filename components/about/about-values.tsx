"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/atoms/glass-card";
import { DollarMark } from "@/components/about/dollar-mark";

const statements: { value: string; text: string }[] = [
  {
    value: "Curiosity",
    text: "I'd rather try something and be wrong than theorize about it and be right too late. Trial and error is how I actually learn: ship the small version, see what breaks, fix the real thing instead of the imagined one.",
  },
  {
    value: "Resilience",
    text: "I don't give up when the first direction turns out wrong. I back up, try the next one, and keep going until something actually holds. Getting stuck isn't the problem; stopping is.",
  },
];

export default function AboutValues() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 mb-16 md:mb-32">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-[1.375rem] font-semibold uppercase tracking-wide text-ink-primary dark:text-ink-inverse">
            Values
          </p>
          <DollarMark className="hidden lg:block size-56 mt-8" />
        </div>
      </div>
      <div className="lg:col-span-8 space-y-4">
        {statements.map(({ value, text }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <GlassCard className="px-6 py-6">
              <p className="relative text-body-lg text-ink-primary dark:text-ink-inverse max-w-2xl leading-relaxed">
                <strong className="italic underline decoration-accent/50 dark:decoration-accent-dark/50 underline-offset-4">
                  {value}.
                </strong>{" "}
                {text}
              </p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
