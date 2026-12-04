import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { parseFrontmatter } from "../src/lib/frontmatter";

const JOURNAL_DIR = path.resolve(__dirname, "../src/content/journal");

/**
 * In production builds, replaces every draft post with an empty stub before it is bundled,
 * so unpublished writing never ships inside the site's JavaScript. `npm run dev` is untouched.
 */
export function journalDrafts(): Plugin {
  return {
    name: "journal-drafts",
    apply: "build",
    enforce: "pre",
    load(id) {
      const [file, query] = id.split("?");
      if (query !== "raw" || !file.endsWith(".md")) return null;
      if (path.dirname(path.resolve(file)) !== JOURNAL_DIR) return null;

      const { data } = parseFrontmatter(readFileSync(file, "utf8"));
      return data.draft === true ? `export default ${JSON.stringify("---\ndraft: true\n---\n")};` : null;
    },
  };
}
