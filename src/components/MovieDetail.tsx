import { useState } from "react";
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
import {
  detailQuery,
  seasonQuery,
  omdbQuery,
  backdrop,
  poster,
  profile,
  formatRuntime,
  idFromSlug,
  type TmdbItem,
} from "@/lib/tmdb";
import { WATCH_FALLBACK } from "@/lib/nav";
import { useI18n } from "@/lib/i18n";


export function MovieDetail({
  type,
  id: slug,
}: {
  type: "movie" | "tv";
  id: string;
}) {
  const id = idFromSlug(slug);
  const { data } = useSuspenseQuery(detailQuery(type, id));
  const { t } = useI18n();
  const [trailer, setTrailer] = useState<string | null>(null);
  const [tab, setTab] = useState<"about" | "episodes">("about");
  const [copied, setCopied] = useState(false);

  const title = data.title || data.name;
  const year = (data.release_date || data.first_air_date || "").slice(0, 4);
  const runtime =
    data.runtime || (data.episode_run_time?.[0] ?? null);
  const runtimeLabel = formatRuntime(runtime);
  const genres: { id: number; name: string }[] = data.genres ?? [];
  const cast = (data.credits?.cast ?? []).slice(0, 15);
  const imdbId: string | undefined =
    data.imdb_id || data.external_ids?.imdb_id || undefined;
  const { data: omdb } = useQuery(omdbQuery(imdbId));
  const similar = (
    (data.similar?.results ?? data.recommendations?.results ?? []) as TmdbItem[]
  ).filter((i) => i.poster_path);
  const trailerVid = (data.videos?.results ?? []).find(
    (v: { site: string; type: string; key: string }) =>
      v.site === "YouTube" && v.type === "Trailer",
  );

  const openTrailer = () => {
    if (trailerVid) setTrailer(trailerVid.key);
    else window.open(WATCH_FALLBACK, "_blank");
  };
  const watchOnline = () => window.open(WATCH_FALLBACK, "_blank");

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
      {/* Backdrop banner — autoplays the muted trailer in the background
          when one is available, otherwise shows the backdrop image */}
      <div className="relative h-[40vh] min-h-[260px] w-full overflow-hidden bg-surface sm:h-[52vh]">
        <img
          src={backdrop(data.backdrop_path, "original") ?? ""}
          alt={title}
          className="h-full w-full object-cover object-top"
        />
        {trailerVid && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <iframe
              className="absolute left-1/2 top-1/2 h-[max(56.25vw,100%)] w-[max(177.78vh,100%)] -translate-x-1/2 -translate-y-1/2"
              src={`https://www.youtube.com/embed/${trailerVid.key}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerVid.key}&playsinline=1&modestbranding=1&rel=0&showinfo=0`}
              title={`${title} background trailer`}
              allow="autoplay; encrypted-media"
              tabIndex={-1}
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/10" />
      </div>


      <div className="relative -mt-28 px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row">
          <motion.img
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            src={poster(data.poster_path, "w500") ?? ""}
            alt={title}
            className="mx-auto w-40 shrink-0 rounded-xl object-cover shadow-2xl ring-1 ring-border sm:mx-0 sm:w-52"
          />

          <div className="flex flex-1 flex-col gap-3">
            <h1 className="text-2xl font-extrabold sm:text-4xl">{title}</h1>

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

            {/* Inline trailer player (fixed in page, no popup overlay) */}
            <AnimatePresence>
              {trailer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-xl ring-1 ring-border">
                    <button
                      onClick={() => setTrailer(null)}
                      aria-label="Close trailer"
                      className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-background/80 ring-1 ring-border transition-colors hover:bg-surface"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${trailer}?autoplay=1`}
                      title={`${title} trailer`}
                      allow="autoplay; encrypted-media; fullscreen"
                      allowFullScreen
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Banner ad: sits directly below the movie info, and directly
                below the trailer player whenever a trailer is playing */}
            <AdBanner format="728x90" className="mt-5 max-w-3xl" />
          </div>
        </div>


        {/* Tabs */}
        <div className="mt-8 flex gap-6 border-b border-border">
          <TabButton active={tab === "about"} onClick={() => setTab("about")}>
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
            <h2 className="mb-3 text-lg font-bold">{t("Top Cast")}</h2>
            <div className="row-scroll flex gap-4 overflow-x-auto pb-2">
              {cast.map(
                (c: {
                  id: number;
                  name: string;
                  character: string;
                  profile_path: string | null;
                }) => (
                  <div key={c.id} className="w-24 shrink-0 text-center">
                    <img
                      src={
                        profile(c.profile_path) ??
                        "https://image.tmdb.org/t/p/w185"
                      }
                      alt={c.name}
                      className="mx-auto h-24 w-24 rounded-full object-cover ring-1 ring-border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.visibility =
                          "hidden";
                      }}
                    />
                    <p className="mt-2 truncate text-xs font-semibold">
                      {c.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {c.character}
                    </p>
                  </div>
                ),
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <h2 className="mb-3 text-lg font-bold">{t("Seasons")}</h2>
            <div className="flex flex-col gap-3">
              {(data.seasons ?? []).map(
                (s: {
                  id: number;
                  name: string;
                  episode_count: number;
                  air_date: string | null;
                  poster_path: string | null;
                }) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-4 rounded-xl bg-card p-3 ring-1 ring-border"
                  >
                    <img
                      src={poster(s.poster_path, "w185") ?? ""}
                      alt={s.name}
                      className="h-20 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="font-semibold">{s.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {s.episode_count} episodes
                        {s.air_date ? ` · ${s.air_date.slice(0, 4)}` : ""}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        {similar.length > 0 && (
          <div className="mt-10 -mx-4 sm:-mx-6">
            <ContentRow title="More Like This" items={similar} />
          </div>
        )}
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
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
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
