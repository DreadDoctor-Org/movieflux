const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

export const slugifyTitle = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[0-9]/g, "")
    .replace(/[^a-z]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80) || "title";

export function encodeSlugId(id: number | string) {
  let n = Number(id);
  if (!Number.isFinite(n) || n <= 0) return "mfaa";
  let out = "";
  while (n > 0) {
    out = ALPHABET[n % 26] + out;
    n = Math.floor(n / 26);
  }
  return `mf${out.padStart(3, "a")}`;
}

export function decodeSlugId(slug: string) {
  const match = String(slug).toLowerCase().match(/-mf([a-z]+)$/);
  if (!match) return null;
  let n = 0;
  for (const ch of match[1]) {
    const value = ALPHABET.indexOf(ch);
    if (value < 0) return null;
    n = n * 26 + value;
  }
  return n > 0 ? String(n) : null;
}

export function makeSeoSlug(id: number | string, title?: string | null) {
  const base = slugifyTitle(title || "title");
  return `${base}-${encodeSlugId(id)}`;
}