import Link from "next/link";
import { GlassCard, PillTag, CardArrow } from "../atoms/glass-card";
import { StatusBadge } from "../atoms/status-badge";
import type { Project } from "../home/projects-section";

export function ProjectCard({ name, description, year, tags, slug, status, url }: Project) {
  const caseStudyHref = slug ? `/projects/${slug}` : undefined;

  return (
    <GlassCard className="flex flex-col h-full max-h-[300px] overflow-hidden p-6">
      <div className="relative flex items-center justify-between mb-5">
        <div>
          {status && (
            url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} — ${status}, opens live app`}
                className="relative z-20"
              >
                <StatusBadge status={status} />
              </a>
            ) : (
              <StatusBadge status={status} />
            )
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-mono-sm text-ink-secondary dark:text-ink-tertiary">{year}</span>
          {caseStudyHref && <CardArrow />}
        </div>
      </div>

      <h2 className="relative font-display text-display-sm leading-snug tracking-tight text-ink-primary dark:text-ink-inverse mb-2">
        {caseStudyHref ? (
          <Link href={caseStudyHref} className="after:absolute after:-inset-6 after:z-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
            {name}
          </Link>
        ) : (
          name
        )}
      </h2>

      <p className="relative text-body-sm text-ink-secondary dark:text-ink-tertiary leading-relaxed line-clamp-2 flex-1 mb-6">
        {description}
      </p>

      <div className="relative flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <PillTag key={tag}>{tag}</PillTag>
        ))}
      </div>
    </GlassCard>
  );
}
