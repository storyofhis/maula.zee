"use client";

import type { ReactNode } from "react";
import { ThinkingOrb } from "thinking-orbs";

/** Inline "model is working" caption for case studies, written as <thinking-orb> in markdown. */
export function ThinkingNote({ children }: { children?: ReactNode }) {
  return (
    <span className="not-prose my-6 flex items-center justify-center gap-2.5 font-mono text-mono-sm text-ink-tertiary">
      <ThinkingOrb state="composing" size={20} aria-hidden="true" />
      {children}
    </span>
  );
}
