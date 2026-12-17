/** Match the public card's title slug, not the legacy title-plus-ID URL. */
export function crawlSlug(title: string) {
  return title.toLowerCase().normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80) || "title";
}

export function escapeXml(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export const SITEMAP_CHUNK_SIZE = 10_000;

export function chunkSitemapEntries<T>(entries: T[], chunkSize = SITEMAP_CHUNK_SIZE) {
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw new Error("Sitemap chunk size must be a positive integer");
  }
  const pages: T[][] = [];
  for (let offset = 0; offset < entries.length; offset += chunkSize) {
    pages.push(entries.slice(offset, offset + chunkSize));
  }
  return pages;
}

export const RSS_ITEM_LIMIT = 20;