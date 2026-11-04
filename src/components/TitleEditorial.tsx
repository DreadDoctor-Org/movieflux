import { formatRuntime } from "@/lib/tmdb";

/**
 * Long-form, unique editorial content for a single movie or TV series.
 *
 * Everything here is derived from the title's own data (facts, ratings,
 * streaming availability, crew, themes, viewer reviews), so each page carries
 * substantial original written content instead of a bare trailer embed.
 */

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

interface Review {
  id: string;
  author: string;
  content: string;
  created_at?: string;
  author_details?: { rating?: number | null };
}

export interface Detail {
  id: number;
  title?: string;
  name?: string;
  tagline?: string;
  overview?: string;
  status?: string;
  release_date?: string;
  first_air_date?: string;
  last_air_date?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  budget?: number;
  revenue?: number;
  homepage?: string;
  original_language?: string;
  original_title?: string;
  original_name?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  in_production?: boolean;
  type?: string;
  genres?: { id: number; name: string }[];
  spoken_languages?: { english_name?: string; name?: string }[];
  production_countries?: { name: string }[];
  production_companies?: { id: number; name: string }[];
  networks?: { id: number; name: string }[];
  created_by?: { id: number; name: string }[];
  credits?: {
    cast?: { id: number; name: string; character?: string }[];
    crew?: { id: number; name: string; job?: string; department?: string }[];
  };
  keywords?: { keywords?: { id: number; name: string }[]; results?: { id: number; name: string }[] };
  reviews?: { results?: Review[] };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: Provider[];
        rent?: Provider[];
        buy?: Provider[];
        ads?: Provider[];
        free?: Provider[];
      }
    >;
  };
  release_dates?: {
    results?: { iso_3166_1: string; release_dates?: { certification?: string }[] }[];
  };
  content_ratings?: { results?: { iso_3166_1: string; rating?: string }[] };
}

export interface OmdbLike {
  imdb?: string | null;
  rottenTomatoes?: string | null;
  metacritic?: string | null;
  rated?: string | null;
  awards?: string | null;
  boxOffice?: string | null;
  director?: string | null;
  plot?: string | null;
}

const LANGS: Record<string, string> = {
  en: "English", es: "Spanish", fr: "French", de: "German", it: "Italian",
  ja: "Japanese", ko: "Korean", zh: "Chinese", hi: "Hindi", pt: "Portuguese",
  ru: "Russian", ar: "Arabic", tr: "Turkish", th: "Thai", sv: "Swedish",
  nl: "Dutch", pl: "Polish", da: "Danish", no: "Norwegian", fi: "Finnish",
  id: "Indonesian", ta: "Tamil", te: "Telugu", he: "Hebrew", fa: "Persian",
};

const money = (n?: number) =>
  n && n > 0
    ? n.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      })
    : null;

const longDate = (d?: string | null) => {
  if (!d) return null;
  const t = new Date(d + "T00:00:00Z");
  if (Number.isNaN(t.getTime())) return null;
  return t.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
};

function pickProviders(d: Detail) {
  const results = d["watch/providers"]?.results ?? {};
  const region =
    ["US", "GB", "CA", "AU", "IN", "ZA", "NG", "DE", "FR"].find((r) => results[r]) ??
    Object.keys(results)[0];
  if (!region) return { region: null as string | null, link: null as string | null, groups: [] as { label: string; names: string[] }[] };
  const r = results[region]!;
  const names = (list?: Provider[]) =>
    Array.from(new Set((list ?? []).map((p) => p.provider_name)));
  const groups = [
    { label: "Streaming with a subscription", names: names(r.flatrate) },
    { label: "Free with ads", names: names(r.free).concat(names(r.ads)) },
    { label: "Available to rent", names: names(r.rent) },
    { label: "Available to buy", names: names(r.buy) },
  ].filter((g) => g.names.length > 0);
  return { region, link: r.link ?? null, groups };
}

export function TitleEditorial({
  type,
  data,
  omdb,
}: {
  type: "movie" | "tv";
  data: Detail;
  omdb?: OmdbLike | null;
}) {
  const title = data.title || data.name || "This title";
  const kind = type === "tv" ? "series" : "movie";
  const date = data.release_date || data.first_air_date || "";
  const year = date.slice(0, 4);
  const runtime = formatRuntime(data.runtime || data.episode_run_time?.[0] || null);
  const genres = (data.genres ?? []).map((g) => g.name);
  const genreText = genres.length ? genres.join(", ") : type === "tv" ? "Drama series" : "Feature film";
  const lang =
    LANGS[data.original_language ?? ""] ||
    data.spoken_languages?.[0]?.english_name ||
    data.spoken_languages?.[0]?.name ||
    null;
  const countries = (data.production_countries ?? []).map((c) => c.name);
  const companies = (data.production_companies ?? []).map((c) => c.name).slice(0, 4);
  const networks = (data.networks ?? []).map((n) => n.name);
  const cast = (data.credits?.cast ?? []).slice(0, 8);
  const crew = data.credits?.crew ?? [];
  const director =
    crew.find((c) => c.job === "Director")?.name ||
    (data.created_by ?? [])[0]?.name ||
    omdb?.director ||
    null;
  const writers = Array.from(
    new Set(
      crew
        .filter((c) => c.job === "Screenplay" || c.job === "Writer" || c.job === "Story")
        .map((c) => c.name),
    ),
  ).slice(0, 3);
  const composer = crew.find((c) => c.job === "Original Music Composer")?.name ?? null;
  const dop = crew.find((c) => c.job === "Director of Photography")?.name ?? null;
  const keywords = Array.from(
    new Set(
      (data.keywords?.keywords ?? data.keywords?.results ?? []).map((k) => k.name),
    ),
  ).slice(0, 12);
  const cert =
    omdb?.rated && omdb.rated !== "N/A"
      ? omdb.rated
      : type === "movie"
        ? data.release_dates?.results?.find((r) => r.iso_3166_1 === "US")
            ?.release_dates?.find((x) => x.certification)?.certification ?? null
        : data.content_ratings?.results?.find((r) => r.iso_3166_1 === "US")?.rating ?? null;
  const { region, groups } = pickProviders(data);
  // Watch Online / Where-to-watch both lead to the official app download page.
  const watchUrl = "https://movieflux.lovable.app/download";
  const reviews = (data.reviews?.results ?? []).slice(0, 3);
  const rating = data.vote_average ? data.vote_average.toFixed(1) : null;
  const votes = data.vote_count ?? 0;

  const facts: [string, string][] = [
    ["Title", `${title}${year ? ` (${year})` : ""}`],
    data.original_title && data.original_title !== data.title
      ? ["Original title", data.original_title]
      : data.original_name && data.original_name !== data.name
        ? ["Original title", data.original_name]
        : null,
    ["Format", type === "tv" ? "TV series" : "Feature film"],
    ["Genres", genreText],
    date ? [type === "tv" ? "First aired" : "Release date", longDate(date) ?? date] : null,
    type === "tv" && data.last_air_date ? ["Latest episode aired", longDate(data.last_air_date) ?? data.last_air_date] : null,
    type === "tv" && data.number_of_seasons
      ? ["Seasons / episodes", `${data.number_of_seasons} season${data.number_of_seasons > 1 ? "s" : ""} · ${data.number_of_episodes ?? "—"} episodes`]
      : null,
    runtime ? [type === "tv" ? "Episode runtime" : "Runtime", runtime] : null,
    cert ? ["Age rating", cert] : null,
    lang ? ["Original language", lang] : null,
    countries.length ? ["Country", countries.join(", ")] : null,
    rating ? ["Audience score", `${rating}/10 from ${votes.toLocaleString()} ratings`] : null,
    omdb?.imdb && omdb.imdb !== "N/A" ? ["IMDb rating", `${omdb.imdb}/10`] : null,
    omdb?.rottenTomatoes ? ["Rotten Tomatoes", omdb.rottenTomatoes] : null,
    omdb?.metacritic ? ["Metacritic", omdb.metacritic] : null,
    money(data.budget) ? ["Production budget", money(data.budget)!] : null,
    money(data.revenue) ? ["Worldwide box office", money(data.revenue)!] : null,
    data.status ? ["Status", data.status] : null,
    networks.length ? ["Network", networks.join(", ")] : null,
    companies.length ? ["Produced by", companies.join(", ")] : null,
  ].filter(Boolean) as [string, string][];

  const faqs: [string, string][] = [
    [
      `What is ${title} about?`,
      data.overview ||
        omdb?.plot ||
        `${title} is a ${genreText.toLowerCase()} ${kind} available to explore on MovieFlux, with the official trailer, cast list and full production details on this page.`,
    ],
    date
      ? [
          `When was ${title} released?`,
          `${title} ${type === "tv" ? "first aired" : "was released"} on ${longDate(date) ?? date}${
            type === "tv" && data.last_air_date
              ? `, and the most recent episode aired on ${longDate(data.last_air_date)}`
              : ""
          }.`,
        ]
      : null,
    [
      `Where can I watch ${title} online?`,
      groups.length
        ? `In ${region}, ${title} is available via ${groups
            .map((g) => `${g.names.join(", ")} (${g.label.toLowerCase()})`)
            .join("; ")}. You can also download the free MovieFlux app to stream ${title} online in HD and watch it offline on your device.`
        : `Streaming availability for ${title} changes by country. Download the free MovieFlux app to stream ${kind}s online in HD and download titles for offline watching — new platforms add ${kind}s all the time.`,
    ],
    rating
      ? [
          `Is ${title} worth watching?`,
          `${title} holds ${rating}/10 from ${votes.toLocaleString()} viewer ratings${
            omdb?.imdb && omdb.imdb !== "N/A" ? `, plus ${omdb.imdb}/10 on IMDb` : ""
          }${omdb?.rottenTomatoes ? ` and ${omdb.rottenTomatoes} on Rotten Tomatoes` : ""} — a strong signal for fans of ${genreText.toLowerCase()}.`,
        ]
      : null,
    runtime
      ? [
          type === "tv" ? `How long is each episode of ${title}?` : `How long is ${title}?`,
          type === "tv"
            ? `Episodes of ${title} run about ${runtime}, so a full season is a manageable binge.`
            : `${title} runs ${runtime} from opening scene to end credits.`,
        ]
      : null,
    director
      ? [
          `Who made ${title}?`,
          `${title} was ${type === "tv" ? "created" : "directed"} by ${director}${
            writers.length ? `, written by ${writers.join(", ")}` : ""
          }${composer ? `, with music by ${composer}` : ""}${dop ? ` and cinematography by ${dop}` : ""}.`,
        ]
      : null,
    cast.length
      ? [
          `Who stars in ${title}?`,
          `The main cast includes ${cast
            .slice(0, 5)
            .map((c) => (c.character ? `${c.name} as ${c.character}` : c.name))
            .join(", ")}.`,
        ]
      : null,
  ].filter(Boolean) as [string, string][];

  return (
    <section className="mt-12 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-7">
      <h2 className="heading-accent text-xl font-extrabold sm:text-2xl">
        {title}
        {year ? ` (${year})` : ""}: full details, ratings and where to watch
      </h2>

      {/* Facts table */}
      <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-border">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <caption className="sr-only">
            Key facts about {title}: release date, runtime, ratings and production details
          </caption>
          <tbody>
            {facts.map(([k, v], idx) => (
              <tr key={k} className={idx % 2 ? "bg-surface/40" : ""}>
                <th
                  scope="row"
                  className="w-1/3 border-b border-border px-3 py-2 text-left font-semibold text-muted-foreground"
                >
                  {k}
                </th>
                <td className="border-b border-border px-3 py-2 text-foreground/90">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Story */}
      <h3 className="heading-accent mt-8 text-lg font-bold">What {title} is about</h3>
      {data.tagline ? (
        <p className="mt-2 text-sm italic text-muted-foreground">“{data.tagline}”</p>
      ) : null}
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">
        {data.overview || omdb?.plot || `A full synopsis for ${title} is on the way.`}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/80">
        {`Released ${date ? `in ${year}` : "recently"}${countries.length ? ` out of ${countries[0]}` : ""}, ${title} sits in the ${genreText.toLowerCase()} space${
          runtime ? ` and runs ${runtime}` : ""
        }. ${
          director ? `${director} ${type === "tv" ? "created" : "directed"} it` : "It was made"
        }${companies.length ? ` for ${companies[0]}` : ""}${
          cast.length ? `, with ${cast[0]?.name} leading the cast` : ""
        }. ${
          rating
            ? `Viewers have rated it ${rating}/10 across ${votes.toLocaleString()} votes, which puts it among the titles people keep coming back to on MovieFlux.`
            : `It is one of the titles viewers are currently discovering on MovieFlux.`
        }`}
      </p>

      {/* Where to watch */}
      <h3 className="heading-accent mt-8 text-lg font-bold">
        Where to watch {title} — streaming options{region ? ` in ${region}` : ""}
      </h3>
      {groups.length ? (
        <>
          <div className="mt-3 overflow-x-auto rounded-xl ring-1 ring-border">
            <table className="w-full min-w-[420px] border-collapse text-sm">
              <caption className="sr-only">
                Streaming, rental and purchase options for {title}
              </caption>
              <thead>
                <tr className="bg-surface/60">
                  <th scope="col" className="px-3 py-2 text-left font-semibold">
                    How to watch
                  </th>
                  <th scope="col" className="px-3 py-2 text-left font-semibold">
                    Platforms
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.label} className="border-t border-border">
                    <td className="px-3 py-2 text-muted-foreground">{g.label}</td>
                    <td className="px-3 py-2 text-foreground/90">{g.names.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/80">
            Availability is checked per country and can change without notice. If a platform
            above is not in your region, the Watch Online button at the top of this page takes
            you straight to the free MovieFlux app — download it to stream movies and TV series
            online in HD and save titles to your device for offline watching. The official
            trailer is free to play here either way.
          </p>
          <p className="mt-2 text-sm">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan-accent hover:underline"
            >
              Where to watch {title} online — download the free MovieFlux app for HD streaming & offline viewing
            </a>
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">
            {`Full streaming rights for ${title} are not listed for your region yet. The official trailer plays free on this page, and the Watch Online button takes you straight to the free MovieFlux app — download it to stream ${kind}s online in HD and save titles to your device for offline watching. Rights for ${kind}s like this usually move between platforms a few months after release, so it is worth checking back.`}
          </p>
          <p className="mt-2 text-sm">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan-accent hover:underline"
            >
              Where to watch {title} online — download the free MovieFlux app for HD streaming & offline viewing
            </a>
          </p>
        </>
      )}

      {/* Reception */}
      <h3 className="heading-accent mt-8 text-lg font-bold">Ratings and reception</h3>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">
        {rating
          ? `${title} currently averages ${rating}/10 from ${votes.toLocaleString()} viewer ratings.`
          : `${title} is still collecting viewer ratings.`}
        {omdb?.imdb && omdb.imdb !== "N/A" ? ` IMDb users score it ${omdb.imdb}/10.` : ""}
        {omdb?.rottenTomatoes ? ` Rotten Tomatoes critics land at ${omdb.rottenTomatoes}.` : ""}
        {omdb?.metacritic ? ` Metacritic reports ${omdb.metacritic}.` : ""}
        {omdb?.awards && omdb.awards !== "N/A" ? ` Awards: ${omdb.awards}.` : ""}
        {money(data.revenue)
          ? ` At the box office it earned ${money(data.revenue)}${money(data.budget) ? ` against a ${money(data.budget)} budget` : ""}.`
          : ""}
      </p>

      {reviews.length ? (
        <div className="mt-4 flex flex-col gap-3">
          {reviews.map((r) => (
            <blockquote
              key={r.id}
              className="rounded-xl border-l-2 border-cyan-accent bg-surface/40 p-3 text-sm text-foreground/80"
            >
              <p className="line-clamp-6 leading-relaxed">{r.content}</p>
              <footer className="mt-2 text-xs text-muted-foreground">
                — {r.author}
                {r.author_details?.rating ? ` · rated ${r.author_details.rating}/10` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      ) : null}

      {/* Cast & crew prose */}
      {cast.length ? (
        <>
          <h3 className="heading-accent mt-8 text-lg font-bold">Cast and crew of {title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">
            {`${cast
              .map((c) => (c.character ? `${c.name} plays ${c.character}` : c.name))
              .join(", ")}.`}
            {director ? ` ${type === "tv" ? "Created" : "Directed"} by ${director}.` : ""}
            {writers.length ? ` Written by ${writers.join(", ")}.` : ""}
            {composer ? ` Score by ${composer}.` : ""}
            {dop ? ` Cinematography by ${dop}.` : ""}
          </p>
        </>
      ) : null}

      {/* Themes */}
      {keywords.length ? (
        <>
          <h3 className="heading-accent mt-8 text-lg font-bold">Themes and topics in {title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">
            {`Recurring themes viewers pick out in ${title} include ${keywords.join(", ")}. If those are what you are after, the ${genres[0] ? genres[0].toLowerCase() : kind} category is a good next stop.`}
          </p>
        </>
      ) : null}

      {/* FAQ */}
      <h3 className="heading-accent mt-8 text-lg font-bold">
        {title} — frequently asked questions
      </h3>
      <dl className="mt-3 divide-y divide-border overflow-hidden rounded-xl ring-1 ring-border">
        {faqs.map(([q, a]) => (
          <div key={q} className="p-3">
            <dt className="text-sm font-semibold">{q}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground/80">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
