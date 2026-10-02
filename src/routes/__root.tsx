import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Layout } from "../components/Layout";
import { Toaster } from "../components/ui/sonner";

import { LanguageProvider } from "../lib/i18n";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "MovieFlux — Stream Movies & TV Series" },
      {
        name: "description",
        content:
          "MovieFlux — watch trending movies, TV series, and animation with trailers, ratings, and cast. A premium dark streaming experience.",
      },
      { name: "author", content: "MovieFlux" },
      { property: "og:title", content: "MovieFlux — Stream Movies & TV Series" },
      {
        property: "og:description",
        content: "Watch trending movies, TV series, and animation on MovieFlux.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "MovieFlux — Stream Movies & TV Series" },
      { name: "description", content: "MovieFlux is a dark-themed web app for streaming movies and TV series with real video playback." },
      { property: "og:description", content: "MovieFlux is a dark-themed web app for streaming movies and TV series with real video playback." },
      { name: "twitter:description", content: "MovieFlux is a dark-themed web app for streaming movies and TV series with real video playback." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/84632af3-b97f-4b38-af08-73c7f2ffb9cc/id-preview-bef3cf13--4c1582c5-0040-4049-9ecd-03dac7d0b98b.lovable.app-1781564139081.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/84632af3-b97f-4b38-af08-73c7f2ffb9cc/id-preview-bef3cf13--4c1582c5-0040-4049-9ecd-03dac7d0b98b.lovable.app-1781564139081.png" },
      { name: "google-site-verification", content: "OrB_yO3HdSeSBSF00CRYRKeFWIBZ5v5Obp9B6P9n_aE" },
      { name: "msvalidate.01", content: "0EDCBD823A6BF6FC9A40E3C272425870" },
      { name: "monetag", content: "0a7233895380017df12d08f3c5801e6c" },
      { name: "google-adsense-account", content: "ca-pub-4003129432428812" },

      {
        name: "2affe2259bae554c666c45fe8ff0c60dc51eb9c6",
        content: "2affe2259bae554c666c45fe8ff0c60dc51eb9c6",
      },
    ],
    links: [
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      // Speed up first ad + trailer paint: resolve ad/CDN hosts early so
      // impressions are counted before users bounce.
      { rel: "preconnect", href: "https://elegantimpose.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://elegantimpose.com" },
      { rel: "preconnect", href: "https://imasdk.googleapis.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://imasdk.googleapis.com" },
      { rel: "preconnect", href: "https://windy-imagination.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://windy-imagination.com" },
      { rel: "preconnect", href: "https://image.tmdb.org" },
      { rel: "dns-prefetch", href: "https://image.tmdb.org" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Poppins:wght@600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
    scripts: [
      {
        src: "https://analytics.ahrefs.com/analytics.js",
        async: true,
        "data-key": "wJNWI03D0YZgLiVqUTvQCg",
      },
      {
        src: "https://elegantimpose.com/8c/ec/a0/8ceca0d8c46c8ee1e1bcaa0006719a24.js",
        async: true,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as never,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Layout>
          <Outlet />
        </Layout>
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>

  );
}
