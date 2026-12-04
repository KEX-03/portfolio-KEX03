import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { buildPosts, parseFrontmatter } from "../src/lib/frontmatter";
import { applyPreviewMeta, JOURNAL_INDEX_META, postPreviewMeta } from "../src/lib/previewMeta";

const JOURNAL_DIR = path.resolve(__dirname, "../src/content/journal");

function readJournalFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const name of readdirSync(JOURNAL_DIR)) {
    if (name.endsWith(".md")) files[name] = readFileSync(path.join(JOURNAL_DIR, name), "utf8");
  }
  return files;
}

const INDEX_ID = "virtual:journal-index";
const RESOLVED_INDEX_ID = `\0${INDEX_ID}`;

/**
 * `import posts from "virtual:journal-index"` gives every post's metadata (title, date,
 * summary, mood, tags…) without its body. The home-screen widget uses it, so the home page
 * never downloads full entries. Drafts are included only in `npm run dev`.
 */
export function journalIndex(): Plugin {
  let dev = false;
  return {
    name: "journal-index",
    configResolved(config) {
      dev = config.command === "serve";
    },
    resolveId(id) {
      return id === INDEX_ID ? RESOLVED_INDEX_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_INDEX_ID) return null;
      const files = readJournalFiles();
      for (const name of Object.keys(files)) this.addWatchFile(path.join(JOURNAL_DIR, name));
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const index = buildPosts(files, { dev }).map(({ body, ...meta }) => meta);
      return `export default ${JSON.stringify(index)};`;
    },
    configureServer(server) {
      // Adding, editing or deleting an entry refreshes the widget during `npm run dev`.
      const refresh = (file: string) => {
        if (path.dirname(path.resolve(file)) !== JOURNAL_DIR || !file.endsWith(".md")) return;
        const graph = server.environments.client.moduleGraph;
        const mod = graph.getModuleById(RESOLVED_INDEX_ID);
        if (mod) graph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("change", refresh);
      server.watcher.on("unlink", refresh);
    },
  };
}

function writePage(outDir: string, route: string, html: string) {
  const dir = path.join(outDir, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
}

/**
 * After a production build, writes dist/journal/index.html and dist/journal/<slug>/index.html:
 * copies of the app's index.html whose <head> carries that page's title, summary and image,
 * so shared links preview properly. Vercel serves these real files before its SPA rewrite,
 * and the same JavaScript then boots the app on that post.
 */
export function journalPages(): Plugin {
  let outDir = "dist";
  return {
    name: "journal-pages",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const template = readFileSync(path.join(outDir, "index.html"), "utf8");
      const posts = buildPosts(readJournalFiles(), { dev: false });

      writePage(outDir, "journal", applyPreviewMeta(template, JOURNAL_INDEX_META));
      for (const post of posts) {
        writePage(outDir, path.join("journal", post.slug), applyPreviewMeta(template, postPreviewMeta(post)));
      }
      this.info?.(`journal-pages: wrote preview pages for ${posts.length} published ${posts.length === 1 ? "entry" : "entries"}`);
    },
  };
}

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
