"use client";

import { motion } from "framer-motion";
import { PageHeader } from "@/components/molecules/page-header";
import { ProjectCard } from "@/components/projects/project-card";
import { BuildIcon } from "@/components/projects/build-icon";
import type { Project } from "@/components/home/projects-section";

const projects: Project[] = [
  // {
  //   name: "zee.dev",
  //   description: "Personal portfolio and blog — built with Next.js, Tailwind CSS, and Prisma. Features dark mode, view counts, likes, and comments.",
  //   year: "2026",
  //   // status: "Live",
  //   tags: ["Next.js", "TypeScript", "Tailwind", "Prisma"],
  //   github: "https://github.com/storyofhis/portfolio",
  //   url: "#",
  //   slug: "zee-dev",
  // },
  // {
  //   name: "SNAP Payment Gateway",
  //   description: "SNAP-standard payment service integrated with Faspay. Includes transaction tracking via NATS messaging and ElasticSearch.",
  //   year: "2025",
  //   status: "Archived",
  //   tags: ["Go", "NATS", "PostgreSQL", "gRPC"],
  //   slug: "snap-payment-gateway",
  // },
  // {
  //   name: "Gamification Service",
  //   description: "API service for language-learning gamification at Lingotalk. Handles points, streaks, and achievement unlocks at scale.",
  //   year: "2022",
  //   status: "Archived",
  //   tags: ["Node.js", "TypeScript", "FaunaDB", "Docker"],
  //   slug: "gamification-service",
  // },
  {
    name: "CapyRun",
    description: "A guided running app for beginners who keep putting off exercise, so they can finally reach their first 5K.",
    year: "2026",
    // status: "Archived",
    tags: ["SwiftUI", "Swift", "HealthKit"],
    // challenge: "Research Challenge",
    github: "https://github.com/storyofhis/caprince",
    slug: "capyrun",
    image: "/images/project/AppleChallenge/second/design/home.png",
    image2: "/images/project/AppleChallenge/second/design/workout-detail.png",
  },
  // {
  //   name: "PayRun",
  //   description: "Endless runner iOS game built for the Project. Features procedurally generated levels and Game Center integration.",
  //   year: "2026",
  //   status: "Archived",
  //   tags: ["Swift", "SpriteKit", "Game Center"],
  //   url: "#",
  //   slug: "",
  // },
  {
    name: "Scouters",
    description: "A child-safety app for working parents, so kids can roam public spaces independently with real-time peace of mind.",
    year: "2026",
    // status: "Archived",
    // challenge: "Urban Living Experience",
    tags: ["Swift"],
    github: "https://github.com/storyofhis/challenge-4",
    slug: "scouters",
    image: "/images/project/AppleChallenge/fourth/design/map-view.png",
    image2: "/images/project/AppleChallenge/fourth/design/find-children.png",
  },
  {
    name: "SonAR",
    description: "An AR overlay that makes an invisible ultrasonic echo visible, so a robotics student can see why the robot decided to stop, not just that it did.",
    year: "2026",
    // status: "Archived",
    // challenge: "Emerging Tech",
    tags: ["SwiftUI", "Swift", "ARKit", "RealityKit", "Vision", "CoreML"],
    github: "https://github.com/gabriellaawidd/SonAR-ECS",
    slug: "sonar",
    image: "/images/project/AppleChallenge/fifth/design/home.png",
    image2: "/images/project/AppleChallenge/fifth/design/bounce-the-sound.png",
  },
  {
    name: "Moobby",
    description: "A KRL commute companion for Jakarta's Green Line that tells a disrupted rider which alternative actually fits their trip.",
    year: "2026",
    status: "Live",
    tags: ["SwiftUI", "Swift", "MapKit", "CoreLocation", "WidgetKit", "App Intents"],
    url: "https://apps.apple.com/id/app/moobby/id6828776530?l=id",
    slug: "moobby",
    image: "/images/project/Moobby/design/major-disruption.png",
    image2: "/images/project/Moobby/design/alternative-transit.png",
  },
  {
    name: "Presently",
    description: "A daily-activity reminder app for people who tune out generic notifications, delivered in a tone of voice they choose.",
    year: "2026",
    // status: "Archived",
    tags: ["SwiftUI", "Swift", "Apple Foundation Model"],
    slug: "presently",
    image: "/images/project/AppleChallenge/first/design/pick-activities.png",
    image2: "/images/project/AppleChallenge/first/design/notification-style.png",
  },
];

export default function ProjectsPage() {
  return (
    <main className="min-h-screen pt-16 pb-24 px-6 max-w-[1120px] mx-auto">
      <div aria-hidden="true" className="page-ambient pointer-events-none fixed inset-0 -z-10" />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 mb-16">
        <PageHeader
          eyebrow="Projects"
          heading="Things I've built."
          body="A mix of professional work, side projects, and open-source experiments, all built as a product engineer across whatever the problem needed."
          headingWidth="max-w-[560px]"
          className="mb-0!"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
          className="hidden md:block shrink-0 -my-8 md:mr-0 lg:mr-6"
        >
          <BuildIcon className="block size-64 lg:size-80" />
        </motion.div>
      </div>

      <div className="flex flex-col gap-6">
        {[...projects]
          .sort((a, b) => Number(b.status === "Live") - Number(a.status === "Live"))
          .map((project, i) => (
          <motion.div
            key={project.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 + i * 0.06 }}
          >
            <ProjectCard {...project} reverse={i % 2 === 1} />
          </motion.div>
        ))}
      </div>
    </main>
  );
}
