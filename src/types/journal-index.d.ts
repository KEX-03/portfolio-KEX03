/** Provided by the journalIndex() plugin in scripts/journal.ts. */
declare module "virtual:journal-index" {
  import type { JournalPost } from "@/lib/frontmatter";

  const posts: Omit<JournalPost, "body">[];
  export default posts;
}
