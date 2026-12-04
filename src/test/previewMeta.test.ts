import { describe, expect, it } from "vitest";
import type { JournalPost } from "@/lib/frontmatter";
import { applyPreviewMeta, escapeHtml, postPreviewMeta } from "@/lib/previewMeta";

const TEMPLATE = `<!doctype html>
<html>
  <head>
    <meta name="description" content="Site description" />
    <link rel="canonical" href="https://portfolio-kex03.vercel.app/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Site" />
    <meta property="og:description" content="Site description" />
    <meta property="og:url" content="https://portfolio-kex03.vercel.app/" />
    <meta property="og:image" content="https://portfolio-kex03.vercel.app/og-default.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Site" />
    <meta name="twitter:description" content="Site description" />
    <meta name="twitter:image" content="https://portfolio-kex03.vercel.app/og-default.png" />
    <title>Site</title>
  </head>
  <body><div id="root"></div></body>
</html>`;

const post: JournalPost = {
  slug: "shipping-kinetiq",
  title: 'Shipping "Kinetiq" & more',
  date: "2026-12-04",
  tags: ["Projects"],
  summary: "Why <offline> matters.",
  cover: "/journal/kinetiq.jpg",
  draft: false,
  body: "",
  readingMinutes: 1,
};

const meta = (html: string, key: string) => new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`).exec(html)?.[1];

describe("escapeHtml", () => {
  it("escapes characters that would break an attribute", () => {
    expect(escapeHtml(`a & "b" <c> 'd'`)).toBe("a &amp; &quot;b&quot; &lt;c&gt; &#39;d&#39;");
  });
});

describe("applyPreviewMeta", () => {
  const html = applyPreviewMeta(TEMPLATE, postPreviewMeta(post));

  it("sets the title, canonical URL and description for the post", () => {
    expect(html).toContain("<title>Shipping &quot;Kinetiq&quot; &amp; more · Journal · Vivek Sharma</title>");
    expect(html).toContain('<link rel="canonical" href="https://portfolio-kex03.vercel.app/journal/shipping-kinetiq" />');
    expect(meta(html, "description")).toBe("Why &lt;offline&gt; matters.");
  });

  it("sets Open Graph and Twitter tags with absolute URLs", () => {
    expect(meta(html, "og:type")).toBe("article");
    expect(meta(html, "og:url")).toBe("https://portfolio-kex03.vercel.app/journal/shipping-kinetiq");
    expect(meta(html, "og:image")).toBe("https://portfolio-kex03.vercel.app/journal/kinetiq.jpg");
    expect(meta(html, "twitter:image")).toBe("https://portfolio-kex03.vercel.app/journal/kinetiq.jpg");
    expect(meta(html, "twitter:title")).toBe(meta(html, "og:title"));
  });

  it("adds tags that the template doesn't have, without duplicating existing ones", () => {
    expect(meta(html, "article:published_time")).toBe("2026-12-04");
    expect(html.match(/property="og:title"/g)).toHaveLength(1);
    expect(html).toContain('<div id="root"></div>');
  });

  it("falls back to the default image for SVG covers and no cover", () => {
    expect(postPreviewMeta({ ...post, cover: "/journal/a.svg" }).image).toBe("/og-default.png");
    expect(postPreviewMeta({ ...post, cover: undefined }).image).toBe("/og-default.png");
  });

  it("keeps $ characters intact instead of treating them as replacement patterns", () => {
    const out = applyPreviewMeta(TEMPLATE, { ...postPreviewMeta(post), title: "Saving $& costs" });
    expect(out).toContain("<title>Saving $&amp; costs</title>");
  });
});
