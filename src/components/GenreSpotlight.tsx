import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Six featured genre tiles — deep internal links to the /genre/$slug pages. */
const SPOTLIGHT = [
  { slug: "action", name: "Action" },
  { slug: "comedy", name: "Comedy" },
  { slug: "horror", name: "Horror" },
  { slug: "sci-fi", name: "Sci-Fi" },
  { slug: "romance", name: "Romance" },
  { slug: "animation", name: "Animation" },
] as const;

export function GenreSpotlight() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="genre-heading" className="px-0">
      <div className="mb-3 flex items-center justify-between px-4 sm:px-6">
        <h2 id="genre-heading" className="text-lg font-bold sm:text-xl">
          {t("Browse by Genre")}
        </h2>
        <Link
          to="/genre/$slug"
          params={{ slug: "drama" }}
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("View More")}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-6">
        {SPOTLIGHT.map((g) => (
          <Link
            key={g.slug}
            to="/genre/$slug"
            params={{ slug: g.slug }}
            className="group relative flex h-24 items-center justify-between overflow-hidden rounded-2xl border border-border bg-surface px-4 text-sm font-bold transition-all hover:gradient-accent hover:text-background sm:text-base"
          >
            <span>{t(g.name)}</span>
            <ChevronRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </section>
  );
}
