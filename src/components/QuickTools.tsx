import { Link, useNavigate } from "@tanstack/react-router";
import {
  Shuffle,
  TrendingUp,
  Calendar,
  LayoutGrid,
  Bookmark,
  Download,
} from "lucide-react";
import { DOWNLOAD_URL } from "@/lib/nav";
import { useI18n } from "@/lib/i18n";
import { itemSlug, itemType, type TmdbItem } from "@/lib/tmdb";

/** Quick tools bar: one-tap random pick plus shortcut links. */
export function QuickTools({ pool }: { pool: TmdbItem[] }) {
  const { t } = useI18n();
  const navigate = useNavigate();

  const surprise = () => {
    const candidates = (pool ?? []).filter((i) => i.poster_path);
    if (!candidates.length) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const type = itemType(pick);
    void navigate({
      to: type === "tv" ? "/tv/$id" : "/movie/$id",
      params: { id: itemSlug(pick) },
    });
  };

  const chip =
    "flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-medium transition-colors hover:bg-background hover:text-foreground";

  return (
    <section
      aria-label="Quick tools"
      className="flex flex-wrap items-center gap-2 px-4 sm:px-6"
    >
      <span className="mr-1 hidden text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:inline">
        {t("Quick tools")}
      </span>
      <button type="button" onClick={surprise} className={`${chip} gradient-accent border-transparent text-background hover:opacity-90`}>
        <Shuffle className="h-4 w-4" />
        {t("Surprise Me")}
      </button>
      <Link to="/trending" className={chip}>
        <TrendingUp className="h-4 w-4 text-cyan-accent" />
        {t("Trending")}
      </Link>
      <Link to="/upcoming" className={chip}>
        <Calendar className="h-4 w-4 text-cyan-accent" />
        {t("Upcoming")}
      </Link>
      <Link to="/genre/$slug" params={{ slug: "action" }} className={chip}>
        <LayoutGrid className="h-4 w-4 text-cyan-accent" />
        {t("Categories")}
      </Link>
      <Link to="/watchlist" className={chip}>
        <Bookmark className="h-4 w-4 text-cyan-accent" />
        {t("My Watchlist")}
      </Link>
      <a href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" className={chip}>
        <Download className="h-4 w-4 text-cyan-accent" />
        {t("Get the App")}
      </a>
    </section>
  );
}
