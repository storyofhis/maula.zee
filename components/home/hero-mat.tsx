"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, KeyRound, FolderOpen, File, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { useMotionEnv } from "@/lib/use-motion-env";

const HELLO = "hello world!";

type FlatTile = {
  icon: LucideIcon;
  label: string;
  size: number;
  glyphSize: number;
  top: number;
  left: number;
  float: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  faint?: boolean;
};

/** Scattered flat icon tiles layered on top of the isometric mat. */
const FLAT_TILES: FlatTile[] = [
  { icon: FileText, label: "Document", size: 84, glyphSize: 28, top: -40, left: 308, float: 1 },
  { icon: KeyRound, label: "Credentials", size: 64, glyphSize: 22, top: -55, left: 402, float: 4 },
  { icon: FolderOpen, label: "Projects", size: 88, glyphSize: 28, top: 65, left: 322, float: 2 },
  { icon: File, label: "Notes", size: 84, glyphSize: 26, top: 250, left: 290, float: 5 },
  { icon: SlidersHorizontal, label: "Preferences", size: 56, glyphSize: 18, top: 182, left: 410, float: 7, faint: true },
];

/** Same dark beveled frame as the keycap row — not the glass-blur tile. */
function GlassTile({
  label,
  size,
  glyphSize,
  children,
}: {
  label: string;
  size: number;
  glyphSize: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      style={{ width: size, height: size }}
      className="hero-mat-keycap rounded-md flex items-center justify-center text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark"
    >
      <svg aria-hidden="true" width={glyphSize} height={glyphSize} viewBox="0 0 24 24" fill="none">
        {children}
      </svg>
    </button>
  );
}

/** Same keycap frame, for a real brand-icon image instead of a monochrome path. */
function GlassTileImg({
  label,
  src,
  size,
  glyphSize,
}: {
  label: string;
  src: string;
  size: number;
  glyphSize: number;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      style={{ width: size, height: size }}
      className="hero-mat-keycap rounded-md flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" aria-hidden="true" width={glyphSize} height={glyphSize} className="hero-tile-glyph-img object-contain" />
    </button>
  );
}

/** Flat icon tile — same keycap chrome, lucide icon, independent CSS bob. */
function FlatTileButton({ icon: Icon, label, size, glyphSize }: FlatTile) {
  return (
    <button
      type="button"
      aria-label={label}
      style={{ width: size, height: size }}
      className="hero-mat-keycap rounded-2xl flex items-center justify-center text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark"
    >
      <Icon size={glyphSize} strokeWidth={1.6} />
    </button>
  );
}

/**
 * The hero's isometric "cutting mat" scene: a tilted grid plane scattered
 * with floating liquid-glass tech tiles, a keycap row, a typewriter
 * "hello world!" pill, and a flat icon-tile layer on top. Glass/grid colors
 * invert for light mode via Tailwind's `dark:` classes (pure CSS, so
 * there's no post-hydration flash).
 */
export default function HeroMat() {
  const env = useMotionEnv();
  const reduced = env?.endsWith(":reduced") ?? false;

  const sceneRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(HELLO);
  const typeTimer = useRef<number | undefined>(undefined);

  const runTypewriter = () => {
    if (reduced) {
      setText(HELLO);
      return;
    }
    window.clearTimeout(typeTimer.current);
    setText("");
    let i = 0;
    const step = () => {
      if (i <= HELLO.length) {
        setText(HELLO.slice(0, i));
        i += 1;
        typeTimer.current = window.setTimeout(step, i === 1 ? 320 : 65);
      }
    };
    step();
  };

  useEffect(() => {
    runTypewriter();
    return () => window.clearTimeout(typeTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const scene = sceneRef.current;
    if (!scene) return;
    const layers = scene.querySelectorAll<HTMLElement>("[data-parallax]");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      layers.forEach((layer) => {
        const depth = parseFloat(layer.getAttribute("data-parallax") || "0");
        const tx = currentX * depth;
        const ty = currentY * depth;
        if (layer.classList.contains("hero-iso-plane")) {
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateX(48deg) rotateZ(-42deg)`;
        } else {
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        }
      });

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        raf = requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div
      className="relative shrink-0 w-full h-[340px] sm:h-[400px] lg:w-[420px] lg:h-[380px] flex items-center justify-center lg:justify-end overflow-visible select-none"
      aria-label="Interactive isometric workspace preview"
    >
      <div
        ref={sceneRef}
        className="relative w-[520px] h-[440px] scale-[0.52] sm:scale-[0.72] lg:scale-[0.78] origin-center"
      >
        {/* Layer 1: isometric mat + portal well */}
        <div className="hero-iso-stage absolute inset-0 pointer-events-none z-10">
          <div
            data-parallax="4"
            className="hero-iso-plane absolute inset-0 rounded-xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-[#0D0D0D]/90 shadow-[0_12px_24px_-10px_rgba(0,0,0,0.25)] dark:shadow-[0_12px_24px_-10px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            {/* Grid + panel linework: a single currentColor driven by this
                text-color pair, so every stroke/fill below inverts together
                with zero JS and zero risk of a post-hydration flash. */}
            <svg className="w-full h-full text-[#0A0A0A] dark:text-white" viewBox="0 0 960 720" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <defs>
                <pattern id="hero-grid-minor" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity="0.09" strokeWidth="0.75" />
                </pattern>
                <pattern id="hero-grid-major" width="120" height="120" patternUnits="userSpaceOnUse">
                  <rect width="120" height="120" fill="url(#hero-grid-minor)" />
                  <path d="M 120 0 L 0 0 0 120" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="960" height="720" fill="url(#hero-grid-major)" />
              <line x1="0" y1="240" x2="960" y2="240" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="6 6" className="hero-blueprint-flow" />
              <line x1="360" y1="0" x2="360" y2="720" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="6 6" className="hero-blueprint-flow" />
              <line x1="600" y1="0" x2="600" y2="480" stroke="currentColor" strokeOpacity="0.10" strokeWidth="1" strokeDasharray="3 5" />

              <rect x="48" y="48" width="264" height="168" rx="18" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
              <rect x="72" y="72" width="96" height="96" rx="14" fill="currentColor" fillOpacity="0.025" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
              <rect x="192" y="72" width="96" height="44" rx="10" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />

              <g transform="translate(48, 432)">
                <rect width="264" height="216" rx="18" fill="currentColor" fillOpacity="0.065" stroke="currentColor" strokeOpacity="0.13" strokeWidth="1" />
                <circle cx="24" cy="26" r="4" fill="currentColor" fillOpacity="0.18" />
                <circle cx="40" cy="26" r="4" fill="currentColor" fillOpacity="0.12" />
                <circle cx="56" cy="26" r="4" fill="currentColor" fillOpacity="0.08" />
                <rect x="24" y="52" width="140" height="12" rx="6" fill="currentColor" fillOpacity="0.09" />
                <rect x="24" y="76" width="216" height="8" rx="4" fill="currentColor" fillOpacity="0.05" />
                <rect x="24" y="96" width="180" height="8" rx="4" fill="currentColor" fillOpacity="0.04" />
                <rect x="24" y="124" width="100" height="64" rx="12" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />
                <rect x="136" y="124" width="104" height="64" rx="12" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />
              </g>

              <g transform="translate(528, 480)">
                <rect width="336" height="192" rx="18" fill="currentColor" fillOpacity="0.065" stroke="currentColor" strokeOpacity="0.13" strokeWidth="1" />
                <rect x="24" y="24" width="120" height="10" rx="5" fill="currentColor" fillOpacity="0.09" />
                <rect x="24" y="52" width="288" height="40" rx="10" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
                <rect x="24" y="106" width="288" height="40" rx="10" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
              </g>
            </svg>
          </div>
        </div>

        {/* Layer 2: flat icon tiles (new) — scattered top-right, clear of the keycap/pill/panels */}
        <div data-parallax="6" className="absolute inset-0 z-15 pointer-events-none">
          {FLAT_TILES.map((tile) => (
            <div
              key={tile.label}
              className={`absolute pointer-events-auto hero-float-${tile.float}${tile.faint ? " opacity-50" : ""}`}
              style={{ top: tile.top, left: tile.left }}
            >
              <FlatTileButton {...tile} />
            </div>
          ))}
        </div>

        {/* Layer 3: keycap row */}
        <div data-parallax="7" className="absolute left-12 top-36 flex items-center gap-3 z-20">
          <button type="button" aria-label="Grid snap toggle" className="hero-mat-keycap w-12 h-12 rounded-md flex items-center justify-center text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </button>
          <button type="button" aria-label="Command key" className="hero-mat-keycap w-14 h-12 rounded-md flex items-center justify-center text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark">
            <span className="font-mono text-mono-sm">⌘K</span>
          </button>
          <button type="button" aria-label="Layer elevation toggle" className="hero-mat-keycap w-12 h-12 rounded-md flex items-center justify-center text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </button>
        </div>

        {/* Layer 4: "hello world!" pill */}
        <div data-parallax="9" className="absolute left-24 top-52 z-30">
          <button
            type="button"
            aria-label="Replay hello world animation"
            onClick={runTypewriter}
            className="hero-liquid-pill hero-pill-enter px-5 py-2.5 rounded-full inline-flex items-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-accent-dark"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A] dark:bg-white shadow-[0_0_8px_rgba(10,10,10,0.4)] dark:shadow-[0_0_8px_rgba(255,255,255,0.8)]" aria-hidden="true" />
            <span className="inline-flex items-center">
              <span className="font-mono text-mono-sm text-[#0A0A0A] dark:text-white tracking-wide">{text}</span>
              <span className="hero-type-caret" aria-hidden="true" />
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}
