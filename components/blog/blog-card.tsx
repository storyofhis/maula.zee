import Link from "next/link";
import { GlassCard, PillTag, CardArrow } from "../atoms/glass-card";
import { ViewCounter } from "./view-counter";

interface BlogCardProps {
  title: string;
  description: string;
  date: string;
  readTime: string;
  tags: string[];
  slug: string;
}

export function BlogCard({ title, description, date, readTime, tags, slug }: BlogCardProps) {
  return (
    <GlassCard className="flex flex-col h-full max-h-[340px] overflow-hidden p-6">
      <div className="relative flex items-center justify-between gap-4 mb-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-ink-secondary dark:text-ink-tertiary">
          <span>{date}</span>
          <span>·</span>
          <span>{readTime}</span>
          <span>·</span>
          <ViewCounter slug={slug} noIncrement={true} />
        </div>
        <CardArrow />
      </div>

      <h3 className="relative font-display text-display-md leading-snug tracking-tight text-ink-primary dark:text-ink-inverse mb-3">
        <Link href={`/blog/${slug}`} className="after:absolute after:-inset-6 after:z-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
          {title}
        </Link>
      </h3>

      <p className="relative text-body-md text-ink-secondary dark:text-ink-tertiary leading-relaxed line-clamp-2 flex-1 mb-6">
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
