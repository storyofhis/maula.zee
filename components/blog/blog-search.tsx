"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BlogCard } from "@/components/blog/blog-card";
import type { BlogPost } from "@/lib/blog-data";
import { GlassSearch, type GlassSearchLayer } from "@/components/liquid-glass/glass-search";
import { GlassSelect } from "@/components/liquid-glass/glass-select";

interface Props {
  posts: BlogPost[];
}

const POSTS_PER_PAGE = 8;

export function BlogSearch({ posts }: Props) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach((post) => post.tags.forEach((tag) => cats.add(tag)));
    return ["All", ...Array.from(cats).sort()];
  }, [posts]);

  const searchLayers: GlassSearchLayer[] = useMemo(
    () => [
      {
        value: "articles",
        label: "Articles",
        icon: <Newspaper size={16} />,
        items: posts.map((post) => ({
          value: post.slug,
          label: post.title,
          description: post.description,
        })),
      },
    ],
    [posts],
  );

  const filteredPosts = useMemo(() => {
    return posts.filter(
      (post) => selectedCategory === "All" || post.tags.includes(selectedCategory),
    );
  }, [posts, selectedCategory]);

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [filteredPosts, currentPage]);

  return (
    <div className="w-full">
      {/* Search + filters */}
      <div className="mb-10 flex flex-wrap items-center gap-3">
        <GlassSearch
          label="Search articles"
          placeholder="Search articles..."
          layers={searchLayers}
          onAction={(item) => router.push(`/blog/${item.value}`)}
          className="w-full max-w-sm"
        />

        <GlassSelect
          label={<span className="sr-only">Filter by category</span>}
          options={categories.map((cat) => ({ value: cat, label: cat }))}
          value={selectedCategory}
          onValueChange={(next) => {
            setSelectedCategory(next ?? "All");
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Posts grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory + currentPage}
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
