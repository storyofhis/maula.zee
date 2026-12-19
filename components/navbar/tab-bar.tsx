"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, FolderKanban, User } from "lucide-react";
import { GlassLens } from "@/components/liquid-glass/glass-lens";

const tabs = [
  { href: "/",         label: "Home",     icon: Home },
  { href: "/blog",     label: "Blog",     icon: BookOpen },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/about",    label: "About",    icon: User },
];

export default function TabBar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeHref = tabs.find(({ href }) => isActive(href))?.href ?? null;

  return (
    <nav
      aria-label="Primary"
      className="sm:hidden fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] inset-x-4 z-50 transform-gpu"
    >
      <div
        role="tablist"
        data-glass-host
        className="relative isolate flex items-stretch justify-around h-16 glass border border-black/[0.07] dark:border-white/10 rounded-full shadow-lg shadow-black/10 dark:shadow-black/40"
      >
        <GlassLens value={activeHref} />
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === activeHref;
          return (
            <Link
              key={href}
              href={href}
              role="tab"
              aria-selected={active}
              className="relative flex-1 flex flex-col items-center justify-center gap-0.5 min-w-[44px]"
            >
              {active && (
                <span
                  data-glass-highlight
                  className="absolute inset-x-2 inset-y-1.5 rounded-full bg-bg-secondary dark:bg-bg-dark-muted [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <Icon
                size={22}
                strokeWidth={active ? 2.25 : 1.75}
                className={`relative z-20 ${
                  active ? "text-accent dark:text-accent-dark" : "text-ink-tertiary"
                } [[data-glass-traveling]_&]:text-ink-tertiary`}
              />
              <span
                className={`relative z-20 text-[10px] leading-none font-medium ${
                  active ? "text-accent dark:text-accent-dark" : "text-ink-tertiary"
                } [[data-glass-traveling]_&]:text-ink-tertiary`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
