import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GlassButton } from "../liquid-glass/glass-button";
import { GitHubIcon } from "../icons/social-icons";
import { GlassCard, PillTag } from "../atoms/glass-card";
import { StatusBadge } from "../atoms/status-badge";
import type { Project } from "../home/projects-section";

export function ProjectCard({ name, description, year, tags, slug, status, url, github, image, image2, reverse }: Project & { reverse?: boolean }) {
  const caseStudyHref = slug ? `/projects/${slug}` : undefined;

  return (
    <GlassCard className={`flex flex-col ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"} lg:items-center overflow-hidden`}>
      <div className="relative flex flex-col justify-center gap-4 p-8 lg:flex-1 lg:min-w-0">
        <div className="flex items-center gap-2 font-mono text-mono-sm text-ink-tertiary">
          <span>{year}</span>
          {status && (
            <>
              <span aria-hidden="true">·</span>
              <StatusBadge status={status} />
            </>
          )}
        </div>

        <h2 className="font-display text-display-md leading-snug tracking-tight text-ink-primary dark:text-ink-inverse">
          {caseStudyHref ? (
            <Link href={caseStudyHref} className="hover:text-accent dark:hover:text-accent-dark transition-colors duration-150">
              {name}
            </Link>
          ) : (
            name
          )}
        </h2>

        <p className="text-body-sm text-ink-secondary dark:text-ink-tertiary leading-relaxed">
          {description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <PillTag key={tag}>{tag}</PillTag>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          {caseStudyHref && (
            <GlassButton icon={<ArrowUpRight size={13} />} iconPosition="end" asChild>
              <Link href={caseStudyHref}>View Project</Link>
            </GlassButton>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-body-sm text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
            >
              <GitHubIcon size={14} /> Repository
            </a>
          )}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-body-sm text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse transition-colors duration-150"
            >
              <ArrowUpRight size={14} /> Open Live Site
            </a>
          )}
        </div>
      </div>

      {image && (
        <div className={`flex items-center gap-3 shrink-0 p-6 ${reverse ? "lg:pl-8" : "lg:pr-8"}`}>
          <div className="relative w-[130px] sm:w-[150px] aspect-[402/874]">
            <Image
              src={image}
              alt={`${name} app preview`}
              fill
              sizes="150px"
              className="object-cover rounded-2xl shadow-xl"
            />
          </div>
          {image2 && (
            <div className="relative w-[130px] sm:w-[150px] aspect-[402/874]">
              <Image
                src={image2}
                alt={`${name} app preview, second screen`}
                fill
                sizes="150px"
                className="object-cover rounded-2xl shadow-xl"
              />
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
