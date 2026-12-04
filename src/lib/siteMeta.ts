/**
 * Site facts that the build-time link-preview plugin also needs. Kept free of Vite APIs
 * (no import.meta.env) so Node can import it from vite.config.ts.
 */
export const SITE_URL = "https://portfolio-kex03.vercel.app";
export const SITE_NAME = "Vivek Sharma";
/** 1200×630 PNG in public/. LinkedIn and X don't render SVG previews. */
export const DEFAULT_OG_IMAGE = "/og-default.png";
