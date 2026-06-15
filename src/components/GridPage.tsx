import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MovieCard } from "./MovieCard";
import { listQuery, type TmdbItem } from "@/lib/tmdb";

export function GridPage({
  title,
  cacheKey,
  path,
  params,
}: {
  title: string;
  cacheKey: string;
  path: string;
  params?: Record<string, string>;
}) {
  const { data } = useSuspenseQuery(listQuery(cacheKey, path, params));
  const items = (data.results as TmdbItem[]).filter((i) => i.poster_path);

  return (
    <div className="p-4 pb-10 sm:p-6">
      <h1 className="mb-5 text-2xl font-bold sm:text-3xl">{title}</h1>
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.03 } } }}
        className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
      >
        {items.map((item) => (
          <motion.div
            key={item.id}
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
          >
            <MovieCard item={item} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
