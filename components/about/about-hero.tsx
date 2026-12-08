"use client";

import { motion } from "framer-motion";
import { PhotoFrame } from "@/components/about/photo-frame";
import profilePhoto from "@/public/me.webp";

export default function AboutHero() {
  return (
    <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 mb-12 md:mb-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <p className="font-mono text-[1.375rem] font-semibold uppercase tracking-wide text-ink-primary dark:text-ink-inverse mb-6">
          Who I Am
        </p>

        <h1 className="font-display text-display-xl leading-[1.15] md:leading-[1.1] tracking-tight text-ink-primary dark:text-ink-inverse mb-6 md:mb-8 text-balance max-w-[640px]">
          Maula Izza Azizi.
        </h1>

        <p className="text-body-lg text-ink-secondary dark:text-ink-tertiary max-w-[560px] leading-relaxed text-justify">
          Hello! You can call me{" "}
          <span className="text-accent dark:text-accent-dark italic">Zi</span>.{" "}
          <span className="font-bold underline decoration-accent dark:decoration-accent-dark underline-offset-4 text-ink-primary dark:text-ink-inverse">
            Software engineer with 4+ years
          </span>{" "}
          of experience across frontend, backend, and native iOS
          development, currently a Product Engineer building native iOS apps since March
          2026. Spent over a year building event-driven payment gateways and microservices
          in Go (Golang), with strengths in distributed architecture, scale-out, and
          caching. Co-built Moobby, an AI commuting iOS app, and shipped it to the App
          Store, reaching 131 first-time downloads and a 23.6% average conversion rate,
          and I can bring the same end-to-end ownership from launch to iteration to your
          product team.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
        className="shrink-0 self-center md:mr-4 lg:mr-10"
      >
        <PhotoFrame src={profilePhoto} />
      </motion.div>
    </section>
  );
}
