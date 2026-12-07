import { describe, expect, it } from "vitest";
import { buildPosts, parseFrontmatter } from "@/lib/frontmatter";

const post = (frontmatter: string, body = "Body text.") => `---\n${frontmatter}\n---\n${body}`;

describe("parseFrontmatter", () => {
  it("reads strings, quoted strings, booleans and arrays", () => {
    const { data, body } = parseFrontmatter(
      post(`title: "Hello: world"\nmood: 'ok'\ndraft: true\ntags: [Projects, "Career"]\n# a comment\nsummary: plain`),
    );
    expect(data).toEqual({ title: "Hello: world", mood: "ok", draft: true, tags: ["Projects", "Career"], summary: "plain" });
    expect(body).toBe("Body text.");
  });

  it("handles Windows line endings", () => {
    const { data, body } = parseFrontmatter("---\r\ntitle: Hi\r\n---\r\nBody");
    expect(data.title).toBe("Hi");
    expect(body).toBe("Body");
  });

  it("returns the whole file as body when there is no frontmatter", () => {
    expect(parseFrontmatter("Just text")).toEqual({ data: {}, body: "Just text" });
  });
});

describe("buildPosts", () => {
  const files = {
    "/src/content/journal/older.md": post("title: Older\ndate: 2026-01-01\ntags: [Career]", "First paragraph with a [link](https://x.y).\n\nSecond."),
    "/src/content/journal/newer.md": post("title: Newer\ndate: 2026-06-01\nsummary: Given summary"),
    "/src/content/journal/secret.md": post("title: Secret\ndate: 2026-07-01\ndraft: true"),
    "/src/content/journal/_template.md": post("title: Template\ndate: 2026-08-01"),
  };

  it("sorts newest first, skips _ files and hides drafts in production", () => {
    const posts = buildPosts(files, { dev: false });
    expect(posts.map((p) => p.slug)).toEqual(["newer", "older"]);
  });

  it("skips the stripped draft stub that production builds use", () => {
    expect(buildPosts({ "/a/stub.md": post("draft: true", "") }, { dev: false })).toEqual([]);
  });

  it("includes drafts in dev", () => {
    const posts = buildPosts(files, { dev: true });
    expect(posts.map((p) => p.slug)).toEqual(["secret", "newer", "older"]);
    expect(posts[0].draft).toBe(true);
  });

  it("falls back to the first paragraph for the summary, without Markdown", () => {
    const older = buildPosts(files, { dev: false }).find((p) => p.slug === "older")!;
    expect(older.summary).toBe("First paragraph with a link.");
    expect(older.tags).toEqual(["Career"]);
    expect(older.readingMinutes).toBe(1);
  });

  it("reads an optional http(s) discuss link and rejects anything else", () => {
    const [withLink] = buildPosts({ "/a/x.md": post("title: X\ndate: 2026-01-01\ndiscuss: https://www.linkedin.com/posts/abc") }, { dev: false });
    expect(withLink.discuss).toBe("https://www.linkedin.com/posts/abc");
    const [without] = buildPosts({ "/a/y.md": post("title: Y\ndate: 2026-01-01") }, { dev: false });
    expect(without.discuss).toBeUndefined();
    expect(() => buildPosts({ "/a/bad-link.md": post("title: Z\ndate: 2026-01-01\ndiscuss: javascript:alert(1)") }, { dev: false })).toThrow(
      /bad-link\.md.*discuss/,
    );
  });

  it("throws a clear error for a missing title or a bad date", () => {
    expect(() => buildPosts({ "/a/no-title.md": post("date: 2026-01-01") }, { dev: false })).toThrow(/no-title\.md.*title/);
    expect(() => buildPosts({ "/a/bad-date.md": post("title: X\ndate: 4 Dec") }, { dev: false })).toThrow(/bad-date\.md.*YYYY-MM-DD/);
  });
});
