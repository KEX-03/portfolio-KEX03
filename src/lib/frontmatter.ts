/**
 * Journal post parsing. Pure TypeScript with no Vite or DOM APIs, so both the app
 * and the build-time link-preview plugin can use it.
 */

export type FrontmatterValue = string | boolean | string[];

export type JournalPost = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  summary: string;
  mood?: string;
  cover?: string;
  /** Optional http(s) link where the post is discussed, such as its LinkedIn post. */
  discuss?: string;
  draft: boolean;
  body: string;
  readingMinutes: number;
};

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
/** Some Windows editors save files with a leading byte-order mark (U+FEFF). */
const BOM = 0xfeff;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function unquote(value: string): string {
  const v = value.trim();
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
    return v.slice(1, -1);
  }
  return v;
}

function parseValue(raw: string): FrontmatterValue {
  const v = raw.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.startsWith("[") && v.endsWith("]")) {
    return v
      .slice(1, -1)
      .split(",")
      .map(unquote)
      .filter(Boolean);
  }
  return unquote(v);
}

/** Splits a Markdown file into its `---` frontmatter block and its body. */
export function parseFrontmatter(file: string): { data: Record<string, FrontmatterValue>; body: string } {
  const raw = file.charCodeAt(0) === BOM ? file.slice(1) : file;
  const match = FRONTMATTER.exec(raw);
  if (!match) return { data: {}, body: raw };

  const data: Record<string, FrontmatterValue> = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    if (key) data[key] = parseValue(line.slice(colon + 1));
  }
  return { data, body: raw.slice(match[0].length) };
}

function asString(value: FrontmatterValue | undefined): string | undefined {
  if (typeof value === "string") return value || undefined;
  return undefined;
}

/** First paragraph of plain prose, with Markdown syntax stripped, as a fallback summary. */
function firstParagraph(body: string): string {
  const para = body
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^(#|```|\||!\[|>|-|\*|\d+\.)/.test(p));
  if (!para) return "";
  return para
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function slugFromPath(path: string): string {
  const file = path.split("/").pop() ?? path;
  return file.replace(/\.md$/, "");
}

/**
 * Turns `{ path: rawMarkdown }` into validated posts, newest first.
 * Files whose name starts with `_` are skipped; drafts are kept only when `dev` is true.
 */
export function buildPosts(files: Record<string, string>, { dev }: { dev: boolean }): JournalPost[] {
  const posts: JournalPost[] = [];

  for (const [path, raw] of Object.entries(files)) {
    const slug = slugFromPath(path);
    if (slug.startsWith("_")) continue;

    const { data, body } = parseFrontmatter(raw);
    const title = asString(data.title);
    const date = asString(data.date);
    // Checked first: production builds replace drafts with a bare `draft: true` stub (scripts/journal.ts).
    const draft = data.draft === true;
    if (draft && !dev) continue;

    if (!title) throw new Error(`Journal post "${path}" is missing a title in its frontmatter.`);
    if (!date || !DATE.test(date)) throw new Error(`Journal post "${path}" needs a date in YYYY-MM-DD format.`);

    const tags = Array.isArray(data.tags) ? data.tags : asString(data.tags) ? [asString(data.tags)!] : [];
    const discuss = asString(data.discuss);
    if (discuss && !/^https?:\/\//.test(discuss)) {
      throw new Error(`Journal post "${path}" has a discuss link that isn't an http(s) URL.`);
    }

    const words = body.split(/\s+/).filter(Boolean).length;

    posts.push({
      slug,
      title,
      date,
      tags,
      summary: asString(data.summary) ?? firstParagraph(body),
      mood: asString(data.mood),
      cover: asString(data.cover),
      discuss,
      draft,
      body,
      readingMinutes: Math.max(1, Math.round(words / 200)),
    });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
