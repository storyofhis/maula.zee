"use client";

import { motion } from "framer-motion";
import type { CSSProperties } from "react";

// `typescript` and `kubernetes` point at pre-extracted letter/wheel-only
// masks (their source PNGs bake in an opaque colored background, so the
// glyph has to be isolated separately — see public/stack/*-mask.png).
const TECH_STACK: { name: string; mask: string }[] = [
  { name: "Swift", mask: "/stack/swift.png" },
  { name: "Go", mask: "/stack/go.png" },
  { name: "Python", mask: "/stack/python.png" },
  { name: "Node.js", mask: "/stack/nodejs.png" },
  { name: "Docker", mask: "/stack/docker.png" },
  { name: "Kubernetes", mask: "/stack/kubernetes-mask.png" },
];

function maskStyle(mask: string): CSSProperties {
  return {
    WebkitMaskImage: `url(${mask})`,
    maskImage: `url(${mask})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };
}

/** Tech stack grid — same beveled keycap material as the home hero's HeroMat:
    tile background follows the page theme, glyph inverts (black in light
    mode, white in dark mode). */
export default function AboutTechStack() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 mb-16 md:mb-32">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-[1.375rem] font-semibold uppercase tracking-wide text-ink-primary dark:text-ink-inverse">
            Tech Stack
          </p>
          <p className="text-body-sm text-ink-secondary dark:text-ink-tertiary mt-3 max-w-xs">
            Tools I reach for most, from native Apple platforms to backend systems.
          </p>
        </div>
      </div>

      <div className="lg:col-span-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-wrap gap-4"
        >
          {TECH_STACK.map(({ name, mask }) => (
            <div key={name} className="flex flex-col items-center gap-2 w-20">
              <div className="hero-mat-keycap rounded-2xl w-16 h-16 flex items-center justify-center p-2.5">
                <span aria-hidden="true" className="block w-full h-full bg-black dark:bg-white" style={maskStyle(mask)} />
              </div>
              <span className="font-mono text-[11px] text-ink-secondary dark:text-ink-tertiary text-center leading-tight">
                {name}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
