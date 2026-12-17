"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { ZiLogo } from "@/components/icons/zi-logo";
import { useState } from "react";
import { GlassLens } from "@/components/liquid-glass/glass-lens";

const links = [
  { href: "/",         label: "Home"     },
  { href: "/blog",     label: "Blog"     },
  { href: "/projects", label: "Projects" },
  { href: "/about",    label: "About"    },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLinkActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeHref = links.find(({ href }) => isLinkActive(href))?.href ?? null;

  return (
    <header className="fixed top-4 inset-x-0 z-50 flex justify-center px-4">
      <div className="flex items-center gap-1 glass border border-black/[0.07] dark:border-white/10 rounded-2xl pl-4 pr-1.5 h-12 shadow-lg shadow-black/5 dark:shadow-black/40">
        {/* Logo */}
        <Link
          href="/"
          aria-label="zee.dev home"
          className="flex items-center text-ink-primary dark:text-ink-inverse hover:text-accent dark:hover:text-accent-dark transition-colors duration-150 mr-3"
        >
          <ZiLogo size={20} />
        </Link>

        {/* Desktop nav — real page links, carrying the liquid-glass travelling lens */}
        <nav role="tablist" aria-label="Primary" data-glass-host className="hidden sm:flex items-center gap-1 relative isolate">
          <GlassLens key={theme} value={activeHref} />
          {links.map(({ href, label }) => {
            const isActive = href === activeHref;
            return (
              <Link
                key={href}
                href={href}
                role="tab"
                aria-selected={isActive}
                className={`relative px-3 py-1.5 rounded-full text-body-sm transition-colors duration-150 ${
                  isActive
                    ? "text-accent dark:text-accent-dark"
                    : "text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse"
                }`}
              >
                {isActive && <span data-glass-highlight className="absolute inset-0 rounded-full bg-bg-secondary dark:bg-bg-dark-muted" />}
                <span className="relative z-20">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden sm:block w-px h-5 bg-black/[0.07] dark:bg-white/10 mx-1.5" />

        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="hidden sm:inline-flex items-center justify-center size-9 rounded-xl text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse hover:bg-bg-secondary dark:hover:bg-bg-dark-muted transition-colors duration-150"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Mobile controls */}
        <div className="flex sm:hidden items-center gap-1">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex items-center justify-center size-9 rounded-xl text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center size-9 rounded-xl text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav className="sm:hidden absolute top-[calc(100%+0.5rem)] left-4 right-4 glass border border-black/[0.07] dark:border-white/10 rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/40 p-1.5 flex flex-col gap-1">
          {links.map(({ href, label }) => {
            const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl text-body-sm transition-colors duration-150 ${
                  isActive
                    ? "text-accent dark:text-accent-dark font-medium"
                    : "text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse hover:bg-bg-secondary dark:hover:bg-bg-dark-muted"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
