import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "content/blog");

function formatDate(raw: string): string {
    // Frontmatter dates come in as either "YYYY-MM-DD" or "Month D, YYYY".
    // Parse to plain y/m/d first so neither path drifts a day across timezones:
    // ISO strings parse as UTC midnight, everything else as local midnight.
    const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const [year, month, day] = iso
        ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
        : (() => {
            const d = new Date(raw);
            return [d.getFullYear(), d.getMonth() + 1, d.getDate()];
        })();

    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

export interface BlogPost {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    readTime: string;
    content: string;
    project?: string;
    draft?: boolean;
}

export function getAllPosts(): BlogPost[] {
    const files = fs.readdirSync(postsDirectory);

    return files
        .map((fileName) => {
            const slug = fileName.replace(".md", "");

            const fullPath = path.join(postsDirectory, fileName);
            const fileContents = fs.readFileSync(fullPath, "utf8");

            const { data, content } = matter(fileContents);

            return {
                slug,
                content,
                title: data.title,
                description: data.description,
                date: formatDate(data.date),
                tags: data.tags || [],
                readTime: data.readTime,
                project: data.project,
                draft: data.draft === true,
            };
        })
        .filter((post) => !post.draft || process.env.NODE_ENV !== "production");
}

export function getPostBySlug(slug: string): BlogPost | null {
    const posts = getAllPosts();

    const post = posts.find((post) => post.slug === slug);

    return post || null;
}