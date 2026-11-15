// Same-origin APK delivery: fetches the official GitHub release and serves it
// with Content-Disposition: attachment so the browser starts the download
// instantly instead of navigating to a new window or tab.
import { createFileRoute } from "@tanstack/react-router";

const APK_URL =
  "https://github.com/DreadDoctor-Org/MoviesFlux-Releases/releases/latest/download/TrelMovies.apk";

const BASE_HEADERS: Record<string, string> = {
  "content-disposition": 'attachment; filename="TrelMovies.apk"',
  "content-type": "application/vnd.android.package-archive",
  "cache-control": "public, max-age=300",
};

export const Route = createFileRoute("/get-apk")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const upstream = await fetch(APK_URL, {
            redirect: "follow",
            headers: { "User-Agent": "TrelMovies-APK-Delivery/1.0" },
          });
          if (!upstream.ok || !upstream.body) {
            return new Response("APK temporarily unavailable, please retry", {
              status: 502,
              headers: { ...BASE_HEADERS, "content-type": "text/plain", "retry-after": "30" },
            });
          }
          const headers = new Headers(BASE_HEADERS);
          const length = upstream.headers.get("content-length");
          if (length) headers.set("content-length", length);
          return new Response(upstream.body, { status: 200, headers });
        } catch {
          return new Response("APK temporarily unavailable, please retry", {
            status: 502,
            headers: { ...BASE_HEADERS, "content-type": "text/plain", "retry-after": "30" },
          });
        }
      },
      HEAD: async () => new Response(null, { status: 200, headers: BASE_HEADERS }),
    },
  },
});
