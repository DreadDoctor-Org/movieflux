import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  Star,
  Clock,
  Calendar,
  X,
  Share2,
  Check,
  ChevronDown,
} from "lucide-react";
import { ContentRow } from "./ContentRow";
import { AdBanner } from "./AdBanner";
import { RatingsComments } from "./RatingsComments";
import { TitleEditorial } from "./TitleEditorial";
import { PrerollTrailer } from "./PrerollTrailer";
import {
  detailQuery,
  seasonQuery,
  omdbQuery,
  backdrop,
  poster,
  profile,
  formatRuntime,
  personSlug,
  type TmdbItem,
} from "@/lib/tmdb";
import { WATCH_FALLBACK, MONETIZE_URL } from "@/lib/nav";
import { useI18n } from "@/lib/i18n";
import { recordRecent } from "@/lib/recent";

export function MovieDetail({
  type,
  id,
}: {
  type: "movie" | "tv";
  id: string;
}) {
  const { data } = useSuspenseQuery(detailQuery(type, id));
  const { t } = useI18n();
  const [trailer, setTrailer] = useState<string | null>(null);
  const [tab, setTab] = useState<"about" | "episodes">("about");
  const [copied, setCopied] = useState(false);

  const title = data.title || data.name;
  const year = (data.release_date || data.first_air_date || "").slice(0, 4);
  const runtime = data.runtime || (data.episode_run_time?.[0] ?? null);
  const runtimeLabel = formatRuntime(runtime);
  const genres: { id: number; name: string }[] = data.genres ?? [];
  const cast = (data.credits?.cast ?? []).slice(0, 15);
  const imdbId: string | undefined =
    data.imdb_id || data.external_ids?.imdb_id || undefined;
  const { data: omdb } = useQuery(omdbQuery(imdbId));
  const similar = (
    (data.similar?.results ?? data.recommendations?.results ?? []) as TmdbItem[]
  ).filter((i) => i.poster_path);

  useEffect(() => {
    if (!title) return;
    recordRecent({
      id: Number(data.id),
      type,
      title,
      poster_path: data.poster_path ?? null,
    });
  }, [data.id, data.poster_path, title, type]);

  const trailerVid = (data.videos?.results ?? []).find(
    (v: { site: string; type: string; key: string }) =>
      v.site === "YouTube" && v.type === "Trailer"
  );

  const openTrailer = () => {
    if (trailerVid) setTrailer(trailerVid.key);
    else window.open(WATCH_FALLBACK, "_blank");
  };

  const watchOnline = () => {
    window.location.href = "https://movieflux.lovable.app/download";
  };

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareData = { title: `${title} — MovieFlux`, url };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      /* user cancelled — fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="pb-10">
      <div className="relative h-[44vh] min-h-[300px] w-full overflow-hidden bg-surface sm:h-[56vh]">
        <img
          src={backdrop(data.backdrop_path, "w1280") ?? ""}
          alt={title}
          className="h-full w-full object-cover object-top"
        />
        {trailerVid && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <iframe
              className="absolute left-1/2 top-1/2 h-[max(56.25vw,100%)] w-[max(177.78vh,100%)] -translate-x-1/2 -translate-y-1/2"
              src={`https://www.youtube-nocookie.com/embed/${trailerVid.key}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerVid.key}&playsinline=1&modestbranding=1&rel=0&showinfo=0`}
              title={`${title} background trailer`}
              allow="autoplay; encrypted-media"
              tabIndex={-1}
            />
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 95% at 50% 15%, transparent 50%, var(--background) 100%)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/5" />
      </div>

      <div className="relative mx-auto -mt-36 w-full max-w-7xl px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
          <div className="min-w-0">
            <div className="flex flex-col gap-6 sm:flex-row sm:gap-10">
              <motion.img
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                src={poster(data.poster_path, "w342") ?? ""}
                alt={title}
                className="mx-auto w-44 shrink-0 rounded-2xl object-cover shadow-premium ring-1 ring-border sm:mx-0 sm:w-60"
              />

              <div className="flex flex-1 flex-col gap-3">
                <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                  {title}
                </h1>
                {data.tagline ? (
                  <p className="text-sm italic text-cyan-accent sm:text-base">
                    “{data.tagline}”
                  </p>
                ) : null}
                <p className="text-sm font-medium text-muted-foreground">
                  Where to watch &amp; stream {title} online — trailer, cast,
                  ratings and streaming guide
                </p>

                <div className="flex flex-wrap items-center gap-3 text-sm text-foreground/80">
                  {data.vote_average ? (
                    <span className="flex items-center gap-1 font-semibold text-foreground">
                      <Star className="h-4 w-4 fill-green-accent text-green-accent" />
                      {data.vote_average.toFixed(1)}
                      <span className="text-muted-foreground">/10</span>
                    </span>
                  ) : null}
                  {year && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" /> {year}
                    </span>
                  )}
                  {runtimeLabel ? (
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" /> {runtimeLabel}
                    </span>
                  ) : null}
                  {omdb?.rottenTomatoes ? (
                    <span className="flex items-center gap-1 font-semibold text-foreground">
                      🍅 {omdb.rottenTomatoes}
                    </span>
                  ) : null}
                  {omdb?.imdb ? (
                    <span className="rounded bg-[#f5c518] px-1.5 py-0.5 text-xs font-bold text-black">
                      IMDb {omdb.imdb}
                    </span>
                  ) : null}
                  {omdb?.metacritic ? (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      Metacritic {omdb.metacritic}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-xs"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>

                <p className="max-w-3xl text-sm leading-relaxed text-foreground/80">
                  {data.overview}
                </p>

                <div className="mt-2 flex flex-wrap gap-3">
                  <button
                    onClick={watchOnline}
                    className="flex items-center gap-2 rounded-full gradient-accent px-6 py-3 text-sm font-bold text-background transition-transform hover:scale-105"
                  >
                    <Play className="h-4 w-4 fill-background" />
                    {t("Watch Online")}
                  </button>
                  <button
                    onClick={openTrailer}
                    className="flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold transition-colors hover:bg-accent"
                  >
                    <Play className="h-4 w-4" />
                    {t("Trailer")}
                  </button>
                  <button
                    onClick={share}
                    className="flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold transition-colors hover:bg-accent"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-green-accent" />
                        {t("Link copied")}
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        {t("Share")}
                      </>
                    )}
                  </button>
                </div>

                <AnimatePresence>
                  {trailer && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 overflow-hidden"
                    >
                      <div className="relative w-full max-w-3xl">
                        <button
                          onClick={() => setTrailer(null)}
                          aria-label="Close trailer"
                          className="absolute right-2 top-2 z-30 grid h-8 w-8 place-items-center rounded-full bg-background/80 ring-1 ring-border transition-colors hover:bg-surface"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <PrerollTrailer
                          key={trailer}
                          youtubeKey={trailer}
                          title={title}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AdBanner format="728x90" className="mt-5 max-w-3xl" />
              </div>
            </div>

            <div className="mt-8 lg:hidden">
              <QuickFacts type={type} data={data} omdb={omdb} />
            </div>

            <div className="mt-10 min-w-0">
              <div className="mt-8 flex gap-6 border-b border-border">
                <TabButton
                  active={tab === "about"}
                  onClick={() => setTab("about")}
                >
                  {type === "tv" ? t("Top Cast") : t("Cast")}
                </TabButton>
                {type === "tv" && (
                  <TabButton
                    active={tab === "episodes"}
                    onClick={() => setTab("episodes")}
                  >
                    {t("Episodes")}
                  </TabButton>
                )}
              </div>

              {tab === "about" ? (
                <div className="mt-5">
                  <h2 className="heading-accent mb-3 text-lg font-bold">
                    {t("Top Cast")}
                  </h2>
                  <div className="row-scroll flex gap-4 overflow-x-auto pb-2">
                    {cast.map(
                      (c: {
                        id: number;
                        name: string;
                        character: string;
                        profile_path: string | null;
                      }) => (
                        <Link
                          key={c.id}
                          to="/person/$slug"
                          params={{ slug: personSlug(c.name, c.id) }}
                          className="w-24 shrink-0 text-center transition-opacity hover:opacity-80"
                        >
                          <img
                            src={
                              profile(c.profile_path) ??
                              "https://image.tmdb.org/t/p/w185"
                            }
                            alt={c.name}
                            className="mx-auto h-24 w-24 rounded-full object-cover ring-1 ring-border"
                            onError={(e) => {
                              (
                                e.target as HTMLImageElement
                              ).style.visibility = "hidden";
                            }}
                          />
                          <p className="mt-2 truncate text-xs font-semibold">
                            {c.name}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {c.character}
                          </p>
                        </Link>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-5">
                  <h2 className="heading-accent mb-3 text-lg font-bold">
                    {t("Seasons")}
                  </h2>
                  <div className="flex flex-col gap-3">
                    {(data.seasons ?? []).map(
                      (s: {
                        id: number;
                        name: string;
                        season_number: number;
                        episode_count: number;
                        air_date: string | null;
                        poster_path: string | null;
                      }) => (
                        <SeasonRow key={s.id} tvId={id} season={s} />
                      )
                    )}
                  </div>
                </div>
              )}

              {similar.length > 0 && (
                <div className="mt-10 -mx-4 sm:-mx-8 lg:mx-0">
                  <ContentRow title="More Like This" items={similar} />
                </div>
              )}

              <TitleEditorial type={type} data={data} omdb={omdb} />

              <RatingsComments type={type} tmdbId={data.id} />
            </div>
          </div>

          <aside className="hidden self-start lg:block">
            <div className="sticky top-24">
              <QuickFacts type={type} data={data} omdb={omdb} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative pb-3 text-sm font-semibold transition-colors ${
        active
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
      {active && (
        <motion.span
          layoutId="tab-underline"
          className="absolute -bottom-px left-0 h-0.5 w-full gradient-accent"
        />
      )}
    </button>
  );
}

function QuickFacts({
  type,
  data,
  omdb,
}: {
  type: "movie" | "tv";
  data: Record<string, any>;
  omdb:
    | {
        imdb?: string | null;
        rottenTomatoes?: string | null;
        metacritic?: string | null;
      }
    | undefined;
}) {
  const { t } = useI18n();
  const rows: [string, string][] = [];
  const date = data.release_date || data.first_air_date;
  if (date)
    rows.push([type === "tv" ? "First aired" : "Released", String(date)]);
  if (data.status) rows.push(["Status", data.status]);
  if (type === "tv") {
    if (data.number_of_seasons)
      rows.push(["Seasons", String(data.number_of_seasons)]);
    if (data.number_of_episodes)
      rows.push(["Episodes", String(data.number_of_episodes)]);
  } else if (typeof data.runtime === "number" && data.runtime > 0) {
    rows.push(["Runtime", formatRuntime(data.runtime)]);
  }
  if (typeof data.original_language === "string" && data.original_language)
    rows.push(["Original language", data.original_language.toUpperCase()]);
  if (type === "movie" && data.budget)
    rows.push(["Budget", `$${data.budget.toLocaleString()}`]);
  if (type === "movie" && data.revenue)
    rows.push(["Revenue", `$${data.revenue.toLocaleString()}`]);
  const studios = (data.production_companies ?? [])
    .map((c: { name: string }) => c.name)
    .slice(0, 3);
  if (studios.length) rows.push(["Studios", studios.join(", ")]);
  const genreNames: string[] = (data.genres ?? []).map(
    (g: { name: string }) => g.name
  );

  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
      <h2 className="heading-accent mb-4 text-base font-bold">
        {t("Quick facts")}
      </h2>

      {data.vote_average ||
      omdb?.imdb ||
      omdb?.rottenTomatoes ||
      omdb?.metacritic ? (
        <div className="mb-4 rounded-xl bg-surface/60 p-3 text-center">
          <p className="text-3xl font-black text-green-accent">
            {data.vote_average ? data.vote_average.toFixed(1) : "—"}
            <span className="text-sm font-semibold text-muted-foreground">
              /10
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {data.vote_count
              ? `${data.vote_count.toLocaleString()} audience votes`
              : "Audience score"}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 text-[11px] font-semibold">
            {omdb?.imdb ? (
              <span className="rounded bg-[#f5c518] px-1.5 py-0.5 text-black">
                IMDb {omdb.imdb}
              </span>
            ) : null}
            {omdb?.rottenTomatoes ? (
              <span className="rounded bg-surface px-1.5 py-0.5">
                🍅 {omdb.rottenTomatoes}
              </span>
            ) : null}
            {omdb?.metacritic ? (
              <span className="rounded bg-surface px-1.5 py-0.5">
                MC {omdb.metacritic}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {rows.length > 0 && (
        <dl className="mb-4 flex flex-col divide-y divide-border text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-3 py-2">
              <dt className="w-32 shrink-0 text-muted-foreground">{k}</dt>
              <dd className="min-w-0 flex-1 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {genreNames.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {genreNames.map((g) => (
            <span
              key={g}
              className="rounded-full border border-border bg-surface px-3 py-1 text-xs"
            >
              {g}
            </span>
          ))}
        </div>
      )}

      <Link
        to="/download"
        className="flex w-full items-center justify-center gap-2 rounded-full gradient-accent px-4 py-2.5 text-sm font-bold text-background transition-transform hover:scale-105"
      >
        <Play className="h-4 w-4 fill-background" />
        {t("Watch Online")}
      </Link>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        Stream and download{" "}
        {type === "tv" ? "full series" : "full movies"} in the MovieFlux app
      </p>
    </div>
  );
}

interface SeasonInfo {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
}

interface EpisodeInfo {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  runtime?: number | null;
}

function SeasonRow({
  tvId,
  season,
}: {
  tvId: string;
  season: SeasonInfo;
}) {
  const [open, setOpen] = useState(false);
  const [copiedEp, setCopiedEp] = useState<number | null>(null);
  const { data, isLoading } = useQuery({
    ...seasonQuery(tvId, season.season_number),
    enabled: open,
  });
  const episodes: EpisodeInfo[] = data?.episodes ?? [];

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-4 p-3 text-left transition-colors hover:bg-surface"
      >
        <img
          src={poster(season.poster_path, "w185") ?? ""}
          alt={season.name}
          className="h-20 w-14 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{season.name}</h3>
          <p className="text-sm text-muted-foreground">
            {season.episode_count} episodes
            {season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ""}
          </p>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="flex flex-col divide-y divide-border">
              {isLoading && (
                <p className="p-4 text-sm text-muted-foreground">
                  Loading episodes…
                </p>
              )}
              {episodes.map((ep) => {
                const epShareUrl =
                  typeof window !== "undefined"
                    ? `${window.location.origin}${window.location.pathname}?s=${season.season_number}&e=${ep.episode_number}`
                    : "";
                const copyEp = async () => {
                  try {
                    await navigator.clipboard.writeText(epShareUrl);
                    setCopiedEp(ep.id);
                    setTimeout(() => setCopiedEp(null), 2000);
                  } catch {
                    /* ignore */
                  }
                };
                return (
                  <div
                    key={ep.id}
                    id={`s${season.season_number}e${ep.episode_number}`}
                    className="flex items-start gap-3 p-3 sm:p-4"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={
                          ep.still_path
                            ? `https://image.tmdb.org/t/p/w300${ep.still_path}`
                            : poster(season.poster_path, "w185") ?? ""
                        }
                        alt={ep.name}
                        loading="lazy"
                        className="h-16 w-28 rounded-lg object-cover ring-1 ring-border"
                      />
                      <span className="absolute left-1 top-1 rounded bg-background/80 px-1.5 py-0.5 text-[11px] font-bold">
                        S{season.season_number}E{ep.episode_number}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-semibold">
                        {ep.episode_number}. {ep.name}
                      </h4>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                        {ep.overview || "No description available."}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
                        {ep.air_date && <span>{ep.air_date}</span>}
                        {ep.runtime ? (
                          <span>{formatRuntime(ep.runtime)}</span>
                        ) : null}
                        <a
                          href={MONETIZE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-cyan-accent hover:underline"
                        >
                          <Play className="h-3 w-3" /> Trailer
                        </a>
                        <button
                          onClick={copyEp}
                          className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                        >
                          {copiedEp === ep.id ? (
                            <>
                              <Check className="h-3 w-3 text-green-accent" />{" "}
                              Copied
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3 w-3" /> Share
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
