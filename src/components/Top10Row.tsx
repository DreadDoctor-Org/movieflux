import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  poster,
  itemTitle,
  itemYear,
  itemType,
  itemSlug,
  type TmdbItem,
} from "@/lib/tmdb";

/** Netflix-style numbered ranking row built from already-loaded trending data. */
export function Top10Row({ items }: { items: TmdbItem[] }) {
  const { t } = useI18n();
  const list = (items ?? []).slice(0, 10);
  if (!list.length) return null;

  return (
    <section aria-labelledby="top10-heading">
      <h2 id="top10-heading" className="mb-3 px-4 text-lg font-bold sm:px-6 sm:text-xl">
        {t("Top 10 Today")}
      </h2>
      <div className="row-scroll flex gap-4 overflow-x-auto px-4 pb-2 sm:px-6">
        {list.map((item, i) => {
          const type = itemType(item);
          const title = itemTitle(item);
          return (
            <Link
              key={`${type}-${item.id}`}
              to={type === "tv" ? "/tv/$id" : "/movie/$id"}
              params={{ id: itemSlug(item) }}
              className="group relative flex shrink-0 items-center"
              aria-label={`${i + 1}. ${title}${itemYear(item) ? ` (${itemYear(item)})` : ""}`}
            >
              <span
                aria-hidden
                className="z-0 -mr-5 select-none text-[64px] font-black leading-none tracking-tighter text-foreground/10 transition-colors group-hover:text-foreground/20 sm:-mr-6 sm:text-[84px]"
              >
                {i + 1}
              </span>
              {item.poster_path && (
                <img
                  src={poster(item.poster_path, "w342") ?? ""}
                  alt={`${title} poster`}
                  width={140}
                  height={210}
                  loading="lazy"
                  decoding="async"
                  className="z-10 w-[104px] rounded-lg border border-border object-cover shadow-lg transition-transform duration-200 group-hover:scale-105 sm:w-28"
                />
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
