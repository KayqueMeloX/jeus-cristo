/** Site-wide share metadata, so every page names the same brand, address and share image. */
export const SITE_NAME = "My Faith Sanctuary";
export const SITE_URL = "https://jesuscristoapp.com";
export const SHARE_IMAGE = `${SITE_URL}/og-image.jpg`;
export const SITE_DESCRIPTION =
  "Christian devotional e-books, guided prayers and a members app from My Faith Sanctuary, with a 30-day money-back guarantee.";

export interface PageMetaInput {
  title: string;
  description: string;
  /** Path of the page on the site, starting with "/". */
  path: string;
}

export type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

/** Absolute address of a page on the public domain. */
export function pageUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Title, description and the full share card (Open Graph + Twitter) for one page. */
export function pageMeta({ title, description, path }: PageMetaInput): MetaTag[] {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: pageUrl(path) },
    { property: "og:image", content: SHARE_IMAGE },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: SHARE_IMAGE },
  ];
}
