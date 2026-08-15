import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // Cache aggressively: TMDB data barely changes between navigations, so this
  // removes duplicate round-trips and makes route changes feel instant.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 60,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        retry: 1,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Prefetch route data on hover/touch so category switches feel instant,
    // and reuse the query cache instead of refetching on preload.
    defaultPreload: "intent",
    defaultPreloadDelay: 30,
    defaultPreloadStaleTime: 1000 * 60 * 10,
    // Keep the current page on screen briefly instead of flashing a loader.
    defaultPendingMs: 700,
    defaultPendingMinMs: 200,
  });

  return router;
};
