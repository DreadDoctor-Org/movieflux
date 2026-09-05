/**
 * Server-only SEO article generator. Builds long-tail, keyword-rich articles
 * for trending, upcoming and viral titles, with images carrying descriptive
 * alt and title text. Rows are ordinary blog_posts, so the admin can edit,
 * extend or delete anything produced here.
 */

const BASE = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

async function tmdb(path: string, params: Record<string, string> = {}) {
  const key = process.env["TMDB_API_KEY"];
  if (!key) return null;
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) return null;
  return res.json();
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 90) || "article";

interface Raw {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  media_type?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
}

const GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
  878: "Science Fiction", 53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10765: "Sci-Fi & Fantasy", 10768: "War & Politics",
};

export interface AutoDraft {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  cover_alt: string;
  cover_title: string;
  keywords: string[];
  tags: string[];
  source: string;
  tmdb_id: number;
  media_type: string;
  status: string;
  published_at: string;
}

function typeOf(i: Raw): "movie" | "tv" {
  return i.media_type === "tv" || (!i.title && !!i.name) ? "tv" : "movie";
}

function article(i: Raw, bucket: "trending" | "upcoming" | "viral"): AutoDraft | null {
  const type = typeOf(i);
  const name = i.title || i.name;
  if (!name) return null;
  const year = (i.release_date || i.first_air_date || "").slice(0, 4);
  const genres = (i.genre_ids ?? []).map((g) => GENRES[g]).filter(Boolean);
  const genreText = genres.length ? genres.join(", ") : type === "tv" ? "Series" : "Feature film";
  const rating = i.vote_average ? i.vote_average.toFixed(1) : null;
  const kindWord = type === "tv" ? "series" : "movie";
  const detailPath = `/${type}/${slugify(name)}`;

  const headline =
    bucket === "upcoming"
      ? `${name}${year ? ` (${year})` : ""} Release Date, Trailer & Everything We Know`
      : bucket === "viral"
        ? `Why ${name} Is Going Viral Right Now — Full Breakdown, Cast & Where to Watch`
        : `Where to Watch ${name}${year ? ` (${year})` : ""} Online — Trailer, Cast & Review`;

  const slug = slugify(
    bucket === "upcoming"
      ? `${name}-${year || "release"}-release-date-trailer`
      : bucket === "viral"
        ? `why-${name}-is-going-viral-cast-where-to-watch`
        : `watch-${name}-${year || "online"}-online-trailer-cast-review`,
  );

  const cover = i.backdrop_path
    ? `${IMG}/w1280${i.backdrop_path}`
    : i.poster_path
      ? `${IMG}/w780${i.poster_path}`
      : null;
  const posterImg = i.poster_path ? `${IMG}/w500${i.poster_path}` : null;

  const alt = `${name}${year ? ` (${year})` : ""} ${kindWord} still — ${genreText} on MovieFlux`;
  const titleAttr = `${name}${year ? ` (${year})` : ""} — watch ${kindWord} online on MovieFlux`;

  const overview = (i.overview || "").trim();
  const excerpt =
    (overview
      ? overview.slice(0, 200)
      : `Everything you need to know about ${name}: release details, cast, trailer and streaming options.`
    ).replace(/\s+\S*$/, "") + "…";

  const keywords = [
    `watch ${name} online`,
    `${name} full ${kindWord}`,
    `${name} trailer`,
    `${name} cast`,
    year ? `${name} ${year} release date` : `${name} release date`,
    `${name} review`,
    `where to watch ${name}`,
    `${name} streaming free`,
    ...genres.map((g) => `best ${g.toLowerCase()} ${kindWord}s ${year || "2026"}`),
  ].slice(0, 16);

  const factRows = [
    `| Title | **${name}**${year ? ` (${year})` : ""} |`,
    `| Format | ${type === "tv" ? "TV series" : "Movie"} |`,
    `| Genres | ${genreText} |`,
    year ? `| ${type === "tv" ? "First aired" : "Release date"} | ${i.release_date || i.first_air_date} |` : "",
    rating ? `| Audience rating | ${rating}/10 from ${i.vote_count ?? 0} votes |` : "",
    `| Where to watch | [MovieFlux](${detailPath}) |`,
  ].filter(Boolean);

  const factTable = [`| Detail | Information |`, `| :--- | :--- |`, ...factRows].join("\n");

  const faqTable = [
    `| Question | Answer |`,
    `| :--- | :--- |`,
    `| Is ${name} available to stream? | Yes — open the [${name} page](${detailPath}) on MovieFlux. |`,
    `| Does ${name} have a trailer? | The official trailer plays directly on the title page. |`,
    rating
      ? `| Is ${name} worth watching? | With ${rating}/10 from ${i.vote_count ?? 0} viewers, it is one of the stronger ${genreText.toLowerCase()} picks right now. |`
      : `| Is ${name} worth watching? | It is one of the most popular ${kindWord}s on MovieFlux today. |`,
    `| Is it free to watch? | Streaming on MovieFlux is free — no subscription needed. |`,
  ]
    .filter(Boolean)
    .join("\n");

  const blocks = [
    `## ${name}${year ? ` (${year})` : ""} at a glance`,
    factTable,
    cover ? `![${alt}](${cover} "${titleAttr}")` : "",
    `### What ${name} is about`,
    overview ||
      `${name} is one of the most searched ${kindWord}s on MovieFlux right now, and this guide collects the release details, cast information and streaming links in one place.`,
    bucket === "upcoming"
      ? `### ${name} release date and what to expect`
      : `### Why people are searching for ${name}`,
    bucket === "upcoming"
      ? `Fans searching for the ${name} release date can expect it${year ? ` in ${year}` : " soon"}. Until then, the official trailer, first-look images and cast list are the best preview of what the ${genreText.toLowerCase()} ${kindWord} will deliver.`
      : `${name} is trending because it combines ${genreText.toLowerCase()} storytelling with word-of-mouth momentum${rating ? ` and a strong ${rating}/10 audience score` : ""}. Search interest usually spikes around new episodes, trailers and streaming announcements — which is exactly what is happening now.`,
    `### Where to watch ${name} online`,
    `You can open the full ${name} page on MovieFlux for the trailer, cast list${type === "tv" ? ", seasons and episode guide" : ", runtime and ratings"}, then start watching straight away.`,
    `➡️ [Watch ${name} on MovieFlux](${detailPath})`,
    posterImg ? `![${name} official poster artwork](${posterImg} "${name} poster — MovieFlux")` : "",
    `### Similar ${genres[0] ? genres[0].toLowerCase() : kindWord} picks`,
    `If you enjoy ${name}, browse more handpicked titles on MovieFlux:`,
    [
      `- [Trending this week](/trending)`,
      `- [Upcoming releases](/upcoming)`,
      type === "tv" ? `- [All TV series](/tv)` : `- [All movies](/movies)`,
      `- [Most watched](/most-watched)`,
    ].join("\n"),
    `### ${name} FAQ`,
    faqTable,
  ].filter((b) => b !== "");

  const body = blocks.join("\n\n");


  return {
    slug,
    title: headline,
    excerpt,
    content: body,
    cover_image: cover,
    cover_alt: alt,
    cover_title: titleAttr,
    keywords,
    tags: [bucket === "viral" ? "Viral" : bucket === "upcoming" ? "Upcoming" : "Trending", ...genres].slice(0, 6),
    source: "auto",
    tmdb_id: i.id,
    media_type: type,
    status: "published",
    published_at: new Date().toISOString(),
  };
}

export async function buildAutoArticles(): Promise<AutoDraft[]> {
  const [trending, upcoming, popularMovies, popularTv] = await Promise.all([
    tmdb("/trending/all/week"),
    tmdb("/movie/upcoming", { page: "1" }),
    tmdb("/movie/popular", { page: "1" }),
    tmdb("/tv/popular", { page: "1" }),
  ]);

  const buckets: [Raw[], "trending" | "upcoming" | "viral"][] = [
    [(trending?.results ?? []).slice(0, 10), "trending"],
    [
      (upcoming?.results ?? []).slice(0, 8).map((m: Raw) => ({ ...m, media_type: "movie" })),
      "upcoming",
    ],
    [
      [
        ...(popularMovies?.results ?? []).slice(0, 6).map((m: Raw) => ({ ...m, media_type: "movie" })),
        ...(popularTv?.results ?? []).slice(0, 6).map((m: Raw) => ({ ...m, media_type: "tv" })),
      ],
      "viral",
    ],
  ];

  const out: AutoDraft[] = [];
  const seen = new Set<string>();
  for (const [rows, bucket] of buckets) {
    for (const row of rows) {
      const draft = article(row, bucket);
      if (!draft || seen.has(draft.slug)) continue;
      seen.add(draft.slug);
      out.push(draft);
    }
  }
  return out;
}
