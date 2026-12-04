import { buildPosts, type JournalPost } from "@/lib/frontmatter";

export type { JournalPost };

const files = import.meta.glob<string>("/src/content/journal/*.md", { query: "?raw", import: "default", eager: true });

/** Every published post, newest first. Drafts show up only in `npm run dev`. */
export const JOURNAL_POSTS: JournalPost[] = buildPosts(files, { dev: import.meta.env.DEV });

export function findPost(slug: string): JournalPost | undefined {
  return JOURNAL_POSTS.find((p) => p.slug === slug);
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "4 Dec 2026". Dates are parsed as UTC so they never shift a day. */
export function formatPostDate(date: string): string {
  return DATE_FORMAT.format(new Date(`${date}T00:00:00Z`));
}
