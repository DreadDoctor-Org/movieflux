/**
 * Server-only SEO article generator. Builds long-form, long-tail, keyword-rich
 * articles for trending, upcoming and viral titles. Each article is built from
 * the title's own full record (facts, cast and crew, streaming availability,
 * themes, box office, viewer reviews) so the published page carries substantial
 * original written content rather than a stub.
 *
 * Rows are ordinary blog_posts, so the admin can edit, extend or delete
 * anything produced here.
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

interface Detail extends Raw {
  tagline?: string;
  status?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  budget?: number;
  revenue?: number;
  original_language?: string;
  last_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: { id: number; name: string }[];
  production_countries?: { name: string }[];
  production_companies?: { name: string }[];
  networks?: { name: string }[];
  created_by?: { name: string }[];
  spoken_languages?: { english_name?: string; name?: string }[];
  credits?: {
    cast?: { name: string; character?: string; profile_path?: string | null }[];
    crew?: { name: string; job?: string }[];
  };
  keywords?: { keywords?: { name: string }[]; results?: { name: string }[] };
  reviews?: { results?: { author: string; content: string; author_details?: { rating?: number | null } }[] };
  similar?: { results?: Raw[] };
  recommendations?: { results?: Raw[] };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        flatrate?: { provider_name: string }[];
        free?: { provider_name: string }[];
        ads?: { provider_name: string }[];
        rent?: { provider_name: string }[];
        buy?: { provider_name: string }[];
      }
    >;
  };
  release_dates?: { results?: { iso_3166_1: string; release_dates?: { certification?: string }[] }[] };
  content_ratings?: { results?: { iso_3166_1: string; rating?: string }[] };
}

const GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
  878: "Science Fiction", 53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10765: "Sci-Fi & Fantasy", 10768: "War & Politics",
};

const LANGS: Record<string, string> = {
  en: "English", es: "Spanish", fr: "French", de: "German", it: "Italian",
  ja: "Japanese", ko: "Korean", zh: "Chinese", hi: "Hindi", pt: "Portuguese",
  ru: "Russian", ar: "Arabic", tr: "Turkish", th: "Thai", id: "Indonesian",
  ta: "Tamil", te: "Telugu", sv: "Swedish", nl: "Dutch", pl: "Polish",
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

const money = (n?: number) =>
  n && n > 0
    ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    : null;

const longDate = (d?: string | null) => {
  if (!d) return null;
  const t = new Date(d + "T00:00:00Z");
  if (Number.isNaN(t.getTime())) return null;
  return t.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  });
};

const fmtRuntime = (min?: number | null) => {
  if (!min || min <= 0) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h${m ? ` ${m}m` : ""}` : `${m}m`;
};

function providerGroups(d: Detail) {
  const results = d["watch/providers"]?.results ?? {};
  const region =
    ["US", "GB", "CA", "AU", "IN", "ZA", "NG", "DE", "FR"].find((r) => results[r]) ??
    Object.keys(results)[0];
  if (!region) return { region: null as string | null, groups: [] as { label: string; names: string[] }[] };
  const r = results[region]!;
  const names = (list?: { provider_name: string }[]) =>
    Array.from(new Set((list ?? []).map((p) => p.provider_name)));
  const groups = [
    { label: "Subscription streaming", names: names(r.flatrate) },
    { label: "Free with ads", names: [...names(r.free), ...names(r.ads)] },
    { label: "Rent", names: names(r.rent) },
    { label: "Buy", names: names(r.buy) },
  ].filter((g) => g.names.length > 0);
  return { region, groups };
}

const table = (head: [string, string], rows: [string, string][]) =>
  [
    `| ${head[0]} | ${head[1]} |`,
    `| :--- | :--- |`,
    ...rows.map(([a, b]) => `| ${a} | ${b} |`),
  ].join("\n");

function article(
  i: Raw,
  detail: Detail | null,
  bucket: "trending" | "upcoming" | "viral",
): AutoDraft | null {
  const d: Detail = { ...i, ...(detail ?? {}) };
  const type = typeOf(d);
  const name = d.title || d.name;
  if (!name) return null;

  const date = d.release_date || d.first_air_date || "";
  const year = date.slice(0, 4);
  const genres = (d.genres ?? []).map((g) => g.name).length
    ? (d.genres ?? []).map((g) => g.name)
    : (d.genre_ids ?? []).map((g) => GENRES[g]).filter(Boolean);
  const genreText = genres.length ? genres.join(", ") : type === "tv" ? "Series" : "Feature film";
  const genreLower = genreText.toLowerCase();
  const rating = d.vote_average ? d.vote_average.toFixed(1) : null;
  const votes = d.vote_count ?? 0;
  const kindWord = type === "tv" ? "series" : "movie";
  const detailPath = `/${type}/${slugify(name)}`;
  const runtime = fmtRuntime(d.runtime ?? d.episode_run_time?.[0] ?? null);
  const lang =
    LANGS[d.original_language ?? ""] ||
    d.spoken_languages?.[0]?.english_name ||
    d.spoken_languages?.[0]?.name ||
    null;
  const countries = (d.production_countries ?? []).map((c) => c.name);
  const companies = (d.production_companies ?? []).map((c) => c.name).slice(0, 4);
  const networks = (d.networks ?? []).map((n) => n.name);
  const cast = (d.credits?.cast ?? []).slice(0, 8);
  const crew = d.credits?.crew ?? [];
  const director =
    crew.find((c) => c.job === "Director")?.name || (d.created_by ?? [])[0]?.name || null;
  const writers = Array.from(
    new Set(crew.filter((c) => ["Screenplay", "Writer", "Story"].includes(c.job ?? "")).map((c) => c.name)),
  ).slice(0, 3);
  const composer = crew.find((c) => c.job === "Original Music Composer")?.name ?? null;
  const dop = crew.find((c) => c.job === "Director of Photography")?.name ?? null;
  const themes = Array.from(
    new Set((d.keywords?.keywords ?? d.keywords?.results ?? []).map((k) => k.name)),
  ).slice(0, 10);
  const cert =
    type === "movie"
      ? d.release_dates?.results?.find((r) => r.iso_3166_1 === "US")?.release_dates?.find((x) => x.certification)?.certification ?? null
      : d.content_ratings?.results?.find((r) => r.iso_3166_1 === "US")?.rating ?? null;
  const { region, groups } = providerGroups(d);
  const reviews = (d.reviews?.results ?? []).slice(0, 2);
  const related = [
    ...((d.similar?.results ?? []) as Raw[]),
    ...((d.recommendations?.results ?? []) as Raw[]),
  ]
    .filter((r) => r.title || r.name)
    .slice(0, 6);

  const headline =
    bucket === "upcoming"
      ? `${name}${year ? ` (${year})` : ""} Release Date, Trailer, Cast & Everything We Know So Far`
      : bucket === "viral"
        ? `Why ${name} Is Going Viral Right Now — Full Story, Cast, Ratings & Where to Watch`
        : `Where to Watch ${name}${year ? ` (${year})` : ""} Online — Full Details, Trailer, Cast & Review`;

  const slug = slugify(
    bucket === "upcoming"
      ? `${name}-${year || "release"}-release-date-trailer`
      : bucket === "viral"
        ? `why-${name}-is-going-viral-cast-where-to-watch`
        : `watch-${name}-${year || "online"}-online-trailer-cast-review`,
  );

  const cover = d.backdrop_path
    ? `${IMG}/w1280${d.backdrop_path}`
    : d.poster_path
      ? `${IMG}/w780${d.poster_path}`
      : null;
  const posterImg = d.poster_path ? `${IMG}/w500${d.poster_path}` : null;

  const alt = `${name}${year ? ` (${year})` : ""} ${kindWord} still — ${genreText} on MovieFlux`;
  const titleAttr = `${name}${year ? ` (${year})` : ""} — watch ${kindWord} online on MovieFlux`;

  const overview = (d.overview || "").trim();
  const excerpt =
    (overview
      ? overview.slice(0, 220)
      : `Everything you need to know about ${name}: release details, cast, ratings, trailer and streaming options.`
    ).replace(/\s+\S*$/, "") + "…";

  const keywords = [
    `watch ${name} online`,
    `${name} full ${kindWord}`,
    `${name} trailer`,
    `${name} cast and characters`,
    year ? `${name} ${year} release date` : `${name} release date`,
    `${name} review and ratings`,
    `where to watch ${name}`,
    `${name} streaming free`,
    `is ${name} worth watching`,
    runtime ? `how long is ${name}` : `${name} runtime`,
    `${name} ending explained`,
    ...genres.map((g) => `best ${g.toLowerCase()} ${kindWord}s ${year || "2026"}`),
  ].slice(0, 18);

  // ---- Tables ----
  const factRows: [string, string][] = [
    ["Title", `**${name}**${year ? ` (${year})` : ""}`],
    ["Format", type === "tv" ? "TV series" : "Feature film"],
    ["Genres", genreText],
    ...(date
      ? ([[type === "tv" ? "First aired" : "Release date", longDate(date) ?? date]] as [string, string][])
      : []),
    ...(type === "tv" && d.number_of_seasons
      ? ([["Seasons / episodes", `${d.number_of_seasons} season${d.number_of_seasons > 1 ? "s" : ""} · ${d.number_of_episodes ?? "—"} episodes`]] as [string, string][])
      : []),
    ...(runtime ? ([[type === "tv" ? "Episode runtime" : "Runtime", runtime]] as [string, string][]) : []),
    ...(cert ? ([["Age rating", cert]] as [string, string][]) : []),
    ...(lang ? ([["Original language", lang]] as [string, string][]) : []),
    ...(countries.length ? ([["Country", countries.join(", ")]] as [string, string][]) : []),
    ...(rating ? ([["Audience score", `${rating}/10 from ${votes.toLocaleString()} ratings`]] as [string, string][]) : []),
    ...(money(d.budget) ? ([["Budget", money(d.budget)!]] as [string, string][]) : []),
    ...(money(d.revenue) ? ([["Worldwide box office", money(d.revenue)!]] as [string, string][]) : []),
    ...(d.status ? ([["Status", d.status]] as [string, string][]) : []),
    ...(networks.length ? ([["Network", networks.join(", ")]] as [string, string][]) : []),
    ...(companies.length ? ([["Produced by", companies.join(", ")]] as [string, string][]) : []),
    ["Where to watch", `[MovieFlux](${detailPath})`],
  ];
  const factTable = table(["Detail", "Information"], factRows);

  const castTable = cast.length
    ? table(
        ["Actor", "Character"],
        cast.map((c) => [c.name, c.character || "—"] as [string, string]),
      )
    : "";

  const crewRows: [string, string][] = [
    ...(director ? ([[type === "tv" ? "Creator" : "Director", director]] as [string, string][]) : []),
    ...(writers.length ? ([["Writers", writers.join(", ")]] as [string, string][]) : []),
    ...(composer ? ([["Music", composer]] as [string, string][]) : []),
    ...(dop ? ([["Cinematography", dop]] as [string, string][]) : []),
  ];
  const crewTable = crewRows.length ? table(["Role", "Name"], crewRows) : "";

  const watchTable = groups.length
    ? table(
        ["How to watch", "Platforms"],
        groups.map((g) => [g.label, g.names.join(", ")] as [string, string]),
      )
    : "";

  const faqRows: [string, string][] = [
    [
      `What is ${name} about?`,
      overview
        ? overview.replace(/\|/g, "—").slice(0, 300)
        : `${name} is a ${genreLower} ${kindWord} you can explore in full on MovieFlux, trailer included.`,
    ],
    ...(date
      ? ([[`When did ${name} come out?`, `${type === "tv" ? "It first aired" : "It was released"} on ${longDate(date) ?? date}.`]] as [string, string][])
      : []),
    [
      `Where can I watch ${name} online?`,
      groups.length
        ? `In ${region} it is available via ${groups.map((g) => `${g.names.join(", ")} (${g.label.toLowerCase()})`).join("; ")}. The trailer is free on the [${name} page](${detailPath}).`
        : `Availability varies by country. Open the [${name} page](${detailPath}) for the current watch options and the free trailer.`,
    ],
    ...(rating
      ? ([[`Is ${name} worth watching?`, `It holds ${rating}/10 from ${votes.toLocaleString()} viewer ratings, which puts it among the stronger ${genreLower} picks right now.`]] as [string, string][])
      : []),
    ...(runtime
      ? ([[type === "tv" ? `How long is each episode?` : `How long is ${name}?`, type === "tv" ? `About ${runtime} per episode.` : `${runtime} in total.`]] as [string, string][])
      : []),
    ...(director
      ? ([[`Who made ${name}?`, `${type === "tv" ? "Created" : "Directed"} by ${director}${writers.length ? `, written by ${writers.join(", ")}` : ""}.`]] as [string, string][])
      : []),
    ...(cast.length
      ? ([[`Who stars in ${name}?`, cast.slice(0, 5).map((c) => (c.character ? `${c.name} as ${c.character}` : c.name)).join(", ")]] as [string, string][])
      : []),
    [`Is it free to watch?`, `The trailer and full title page on MovieFlux are free — no subscription needed.`],
  ];
  const faqTable = table(["Question", "Answer"], faqRows);

  // ---- Prose ----
  const intro = `${name}${year ? ` (${year})` : ""} is one of the most searched ${genreLower} ${kindWord}s on MovieFlux this week, and this guide pulls together everything worth knowing before you press play: the full plot summary, the confirmed release details, the cast and crew, the ratings, the themes it keeps returning to and exactly where the ${kindWord} can be streamed right now.`;

  const production = `${
    director ? `${director} ${type === "tv" ? "created" : "directed"} ${name}` : `${name} was produced`
  }${companies.length ? ` for ${companies[0]}` : ""}${countries.length ? `, shot out of ${countries.join(" and ")}` : ""}${
    lang ? ` and presented in ${lang}` : ""
  }.${runtime ? ` ${type === "tv" ? `Episodes run about ${runtime}, which makes a season easy to get through in a couple of sittings.` : `The finished cut runs ${runtime}.`}` : ""}${
    money(d.revenue) ? ` Commercially it has taken ${money(d.revenue)} worldwide${money(d.budget) ? ` against a reported ${money(d.budget)} budget` : ""}.` : ""
  }${cert ? ` It carries a ${cert} age rating, so plan accordingly for family viewing.` : ""}`;

  const trendReason =
    bucket === "upcoming"
      ? `Anticipation for ${name} is being driven by the trailer, the first-look stills and the cast list below. Until release${year ? ` in ${year}` : ""}, those are the most reliable preview of what the ${genreLower} ${kindWord} will actually deliver, and we update this page as new footage and confirmed dates land.`
      : `${name} is climbing right now because it pairs ${genreLower} storytelling with real word-of-mouth momentum${rating ? ` and a ${rating}/10 audience score across ${votes.toLocaleString()} votes` : ""}. Search interest for ${kindWord}s like this usually spikes around a new trailer, a new episode drop or a fresh streaming announcement — which is precisely what is happening this week.`;

  const watchProse = groups.length
    ? `The table below reflects the platforms currently carrying ${name} in ${region}. Streaming rights move regularly, so if a platform is not available in your country, open the ${name} page on MovieFlux for the options live in your region — the official trailer plays free there either way.`
    : `Full streaming rights for ${name} are not published for every region yet. The official trailer plays free on the ${name} page on MovieFlux, and the watch options there update as platforms pick the ${kindWord} up — typically within a few months of release.`;

  const themeProse = themes.length
    ? `Viewers consistently pick out these threads in ${name}: ${themes.join(", ")}. If those are the ideas you look for, the ${genres[0] ? genres[0].toLowerCase() : kindWord} category on MovieFlux is the natural next stop.`
    : "";

  const reviewProse = reviews.length
    ? reviews
        .map(
          (r) =>
            `> ${r.content.replace(/\s+/g, " ").slice(0, 420)}…\n>\n> — ${r.author}${
              r.author_details?.rating ? ` · rated ${r.author_details.rating}/10` : ""
            }`,
        )
        .join("\n\n")
    : "";

  const verdict = `**The verdict:** ${
    rating && Number(rating) >= 7
      ? `${name} is an easy recommendation for ${genreLower} fans — the audience score of ${rating}/10 is backed by ${votes.toLocaleString()} votes, and the pacing holds up on a rewatch.`
      : rating
        ? `${name} is a solid, if divisive, watch. At ${rating}/10 from ${votes.toLocaleString()} votes it lands best with viewers who already enjoy ${genreLower}.`
        : `${name} is still building its audience, and early viewers are the ones shaping how it lands. Watch the trailer first and judge for yourself.`
  } Start with the trailer on the [${name} page](${detailPath}), then pick a platform from the table above.`;

  const blocks = [
    `## ${name}${year ? ` (${year})` : ""} at a glance`,
    factTable,
    cover ? `![${alt}](${cover} "${titleAttr}")` : "",
    intro,
    `### What ${name} is about`,
    d.tagline ? `*“${d.tagline}”*` : "",
    overview ||
      `${name} is one of the most searched ${kindWord}s on MovieFlux right now, and this guide collects the release details, cast information and streaming links in one place.`,
    `### How ${name} was made`,
    production,
    bucket === "upcoming" ? `### ${name} release date and what to expect` : `### Why people are searching for ${name}`,
    trendReason,
    posterImg ? `![${name} official poster artwork](${posterImg} "${name} poster — MovieFlux")` : "",
    `### Where to watch ${name} online${region ? ` (${region})` : ""}`,
    watchProse,
    watchTable,
    `➡️ [Watch ${name} on MovieFlux](${detailPath})`,
    castTable ? `### ${name} cast and characters` : "",
    castTable,
    cast.length
      ? `${cast[0]?.name} anchors the ${kindWord}${cast[0]?.character ? ` as ${cast[0].character}` : ""}, supported by ${cast.slice(1, 4).map((c) => c.name).join(", ")}. The full credited cast, with photos and filmographies, is on the [${name} page](${detailPath}).`
      : "",
    crewTable ? `### Behind the camera` : "",
    crewTable,
    themeProse ? `### Themes and topics in ${name}` : "",
    themeProse,
    reviewProse ? `### What viewers are saying about ${name}` : "",
    reviewProse,
    `### Ratings and reception`,
    `${rating ? `${name} averages ${rating}/10 from ${votes.toLocaleString()} viewer ratings on MovieFlux.` : `${name} is still collecting viewer ratings.`} You can add your own score and leave a comment directly on the title page, and the running average updates for everyone.`,
    verdict,
    related.length ? `### If you liked ${name}, watch these next` : "",
    related.length
      ? related
          .map((r) => {
            const rn = r.title || r.name || "";
            const rt = typeOf(r);
            return `- [${rn}](/${rt}/${slugify(rn)}) — ${(r.overview || "").replace(/\s+/g, " ").slice(0, 110)}…`;
          })
          .join("\n")
      : "",
    `### Keep browsing MovieFlux`,
    [
      `- [Trending this week](/trending)`,
      `- [Upcoming releases](/upcoming)`,
      type === "tv" ? `- [All TV series](/tv)` : `- [All movies](/movies)`,
      `- [Most watched](/most-watched)`,
    ].join("\n"),
    `### ${name} FAQ`,
    faqTable,
  ].filter((b) => b !== "");

  return {
    slug,
    title: headline,
    excerpt,
    content: blocks.join("\n\n"),
    cover_image: cover,
    cover_alt: alt,
    cover_title: titleAttr,
    keywords,
    tags: [bucket === "viral" ? "Viral" : bucket === "upcoming" ? "Upcoming" : "Trending", ...genres].slice(0, 6),
    source: "auto",
    tmdb_id: d.id,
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
    // Fetch full records in small batches so articles carry real depth
    // (cast, crew, themes, availability, reviews) without hammering upstream.
    for (let n = 0; n < rows.length; n += 4) {
      const chunk = rows.slice(n, n + 4);
      const details = await Promise.all(
        chunk.map((row) => {
          const type = typeOf(row);
          return tmdb(`/${type}/${row.id}`, {
            append_to_response:
              type === "tv"
                ? "credits,keywords,reviews,similar,recommendations,watch/providers,content_ratings"
                : "credits,keywords,reviews,similar,recommendations,watch/providers,release_dates",
          }).catch(() => null);
        }),
      );
      chunk.forEach((row, idx) => {
        const draft = article(row, details[idx] as Detail | null, bucket);
        if (!draft || seen.has(draft.slug)) return;
        seen.add(draft.slug);
        out.push(draft);
      });
    }
  }
  return out;
}
