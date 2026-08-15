import { InfiniteGrid } from "./InfiniteGrid";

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
  // `page` is owned by the infinite pager, so it never comes from `params`.
  const { page: _page, ...rest } = params ?? {};

  return (
    <div className="p-4 pb-10 sm:p-6">
      <h1 className="mb-5 text-2xl font-bold sm:text-3xl">{title}</h1>
      <InfiniteGrid cacheKey={cacheKey} path={path} params={rest} />
    </div>
  );
}
