import { buildPosts, type JournalPost } from "@/lib/frontmatter";

export type { JournalPost };

const files = import.meta.glob<string>("/src/content/journal/*.md", { query: "?raw", import: "default", eager: true });

/** Every published post, newest first. Drafts show up only in `npm run dev`. */
export const JOURNAL_POSTS: JournalPost[] = buildPosts(files, { dev: import.meta.env.DEV });

export function findPost(slug: string): JournalPost | undefined {
  return JOURNAL_POSTS.find((p) => p.slug === slug);
}

export { formatPostDate } from "@/lib/postDate";
