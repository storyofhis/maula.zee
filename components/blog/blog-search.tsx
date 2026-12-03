"use client";

import { useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BorderBeam } from "border-beam";
import { BlogCard } from "@/components/blog/blog-card";
import type { BlogPost } from "@/lib/blog-data";
import { useTheme } from "@/components/providers/theme-provider";
import { useMotionEnv } from "@/lib/use-motion-env";

interface Props {
  posts: BlogPost[];
}

const POSTS_PER_PAGE = 8;

export function BlogSearch({ posts }: Props) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [focused, setFocused] = useState(false);
  const { theme } = useTheme();
  const env = useMotionEnv();

  const categories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach((post) => post.tags.forEach((tag) => cats.add(tag)));
    return ["All", ...Array.from(cats).sort()];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesQuery =
        !query ||
        `${post.title} ${post.description} ${post.content} ${post.tags.join(" ")}`
          .replace(/[#_*`>\-\n]/g, " ")
          .toLowerCase()
          .includes(query);
      const matchesCategory =
        selectedCategory === "All" || post.tags.includes(selectedCategory);
      return matchesQuery && matchesCategory;
    });
  }, [search, posts, selectedCategory]);

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [filteredPosts, currentPage]);

  return (
    <div className="w-full">
      {/* Search + filters */}
      <div className="mb-10 space-y-4">
        <div className="relative group max-w-sm">
          <Search className="absolute z-10 left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-secondary dark:text-ink-tertiary group-focus-within:text-ink-primary dark:group-focus-within:text-ink-inverse transition-colors duration-150" />
          {/* Beam only while typing; rotate presets don't honor reduced motion on their own. */}
          <BorderBeam
            size="line"
            colorVariant="ocean"
            staticColors
            theme={theme}
            strength={0.8}
            active={focused && !!env && !env.endsWith(":reduced")}
          >
            <input
              type="text"
              aria-label="Search articles"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="w-full rounded-full border border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/[0.035] backdrop-blur pl-9 pr-4 py-2 text-body-sm text-ink-primary dark:text-ink-inverse placeholder:text-ink-secondary dark:placeholder:text-ink-tertiary focus:outline-none focus:border-accent dark:focus:border-accent-dark focus:ring-2 focus:ring-accent/30 transition-colors duration-150"
            />
          </BorderBeam>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              aria-pressed={selectedCategory === cat}
              className={`font-mono text-mono-sm px-3.5 min-h-11 inline-flex items-center rounded-full border transition-colors duration-150 ${
                selectedCategory === cat
                  ? "bg-accent text-ink-inverse border-accent"
                  : "text-ink-secondary dark:text-ink-tertiary border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/[0.035] backdrop-blur hover:text-ink-primary dark:hover:text-ink-inverse hover:border-black/20 dark:hover:border-white/25"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Posts grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory + search + currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {paginatedPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {paginatedPosts.map((post, idx) => (
                <motion.div
                  className="h-full"
                  key={post.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, ease: "easeOut" }}
                >
                  <BlogCard {...post} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-32 text-center">
              <p className="font-mono text-mono-sm text-ink-tertiary">No articles found.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-16 flex items-center justify-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/[0.035] backdrop-blur text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse hover:border-black/20 dark:hover:border-white/25 transition-colors duration-150 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-9 h-9 flex items-center justify-center rounded-full font-mono text-mono-sm transition-colors duration-150 ${
                currentPage === page
                  ? "bg-accent text-ink-inverse"
                  : "text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse hover:bg-black/5 dark:hover:bg-white/[0.06]"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/[0.035] backdrop-blur text-ink-secondary dark:text-ink-tertiary hover:text-ink-primary dark:hover:text-ink-inverse hover:border-black/20 dark:hover:border-white/25 transition-colors duration-150 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
