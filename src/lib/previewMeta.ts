/**
 * Rewrites the <head> of the built index.html so a page has its own link preview
 * (title, description, image) on LinkedIn, X, Slack, WhatsApp and search results.
 * Pure string work, shared by the build plugin and the tests.
 */

import type { JournalPost } from "./frontmatter";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "./siteMeta";

export type PreviewMeta = {
  title: string;
  description: string;
  /** Path on the site, e.g. "/journal/hello". */
  path: string;
  /** Absolute URL or a site path. */
  image: string;
  type: "website" | "article";
  publishedTime?: string;
};

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

function absolute(urlOrPath: string): string {
  return /^https?:\/\//.test(urlOrPath) ? urlOrPath : `${SITE_URL}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;
}

/** Sets `<meta {attr}="{key}" content="…">`, adding the tag before </head> if it isn't there. */
function setMeta(html: string, attr: "name" | "property", key: string, value: string): string {
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
  const existing = new RegExp(`<meta\\s+${attr}="${key.replace(/[.:]/g, "\\$&")}"[^>]*>`);
  return existing.test(html) ? html.replace(existing, () => tag) : html.replace("</head>", () => `    ${tag}\n  </head>`);
}

export function applyPreviewMeta(html: string, meta: PreviewMeta): string {
  const url = absolute(meta.path);
  const image = absolute(meta.image);

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(meta.title)}</title>`)
    .replace(/<link\s+rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${escapeHtml(url)}" />`);

  out = setMeta(out, "name", "description", meta.description);
  out = setMeta(out, "property", "og:type", meta.type);
  out = setMeta(out, "property", "og:title", meta.title);
  out = setMeta(out, "property", "og:description", meta.description);
  out = setMeta(out, "property", "og:url", url);
  out = setMeta(out, "property", "og:image", image);
  out = setMeta(out, "name", "twitter:title", meta.title);
  out = setMeta(out, "name", "twitter:description", meta.description);
  out = setMeta(out, "name", "twitter:image", image);
  if (meta.publishedTime) out = setMeta(out, "property", "article:published_time", meta.publishedTime);
  return out;
}

/** Social sites don't render SVG previews, so SVG covers fall back to the default image. */
export function previewImageFor(post: JournalPost): string {
  return post.cover && !/\.svg$/i.test(post.cover) ? post.cover : DEFAULT_OG_IMAGE;
}

export function postPreviewMeta(post: JournalPost): PreviewMeta {
  return {
    title: `${post.title} · Journal · ${SITE_NAME}`,
    description: post.summary || `A journal entry by ${SITE_NAME}.`,
    path: `/journal/${post.slug}`,
    image: previewImageFor(post),
    type: "article",
    publishedTime: post.date,
  };
}

export const JOURNAL_INDEX_META: PreviewMeta = {
  title: `Journal · ${SITE_NAME}`,
  description: "Notes on what I'm building, the problems I run into, the fixes I'm weighing, and how I think about my career.",
  path: "/journal",
  image: DEFAULT_OG_IMAGE,
  type: "website",
};
