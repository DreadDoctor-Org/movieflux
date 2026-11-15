import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Smartphone, Tv, Download, Check, ShieldCheck, Zap, Globe, Star } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";

// Official release link; preserve the same APK destination for all devices.
export const APK_URL = "https://github.com/DreadDoctor-Org/MoviesFlux-Releases/releases/latest/download/TrelMovies.apk";
const PAGE_URL = "https://movieflux.lovable.app/download";
const TITLE = "MovieFlux APK Download (MoviesFlux) — Android & Firestick";
const DESC =
  "Download MovieFlux APK (MoviesFlux) for Android and Firestick. Stream movies, TV series and anime in HD, download for offline watching. APK size: 66.58 MB.";

const FAQ = [
  ["Is MoviesFlux APK the same as MovieFlux APK?", "This page is the MovieFlux download page. The Android release file is named MoviesFlux.apk and is served directly from this page by the Download APK button."],
  ["How large is the MovieFlux APK?", "The app download size is 66.58 MB. Use a stable connection and leave additional storage space for installation and any movies you save for offline watching."],
  ["Is the MovieFlux app free to download?", "Yes. The MovieFlux APK is completely free to download and install on Android phones, tablets and Android TV. No credit card or subscription is required."],
  ["How do I install the MovieFlux APK on Android?", "Tap Download APK, open the downloaded file, allow installation from your browser when Android asks (Settings → Install unknown apps), then tap Install and open MovieFlux."],
  ["Is MovieFlux a good MovieBox alternative?", "MovieFlux is built as a lightweight MovieBox alternative: trending movies, TV series and anime with full season and episode lists, HD streaming, movie downloads for offline watching, ratings, a personal watchlist and fast search in one app."],
  ["What is the best app to watch movies online?", "The best movie app is one that is free, fast and always up to date. MovieFlux shows what is trending, upcoming and most watched every day, streams movies, TV series and anime in HD, and lets you download titles to watch offline."],
  ["Does MovieFlux work on Android TV and Firestick?", "Yes. The same APK can be sideloaded on Android TV boxes, smart TVs running Android TV and Amazon Fire TV / Firestick devices."],
  ["Can I install the MovieFlux APK on iPhone or PC?", "An APK is an Android installation file, not an iPhone or Windows installer. You can browse movie details, ratings and your device's watchlist on the MovieFlux website; this download is for Android and Fire TV devices."],
];

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      {
        name: "keywords",
        content:
          "MovieFlux APK, MoviesFlux APK, MovieFlux app download, movie APK download, free movie apps, Android movie app, Firestick movie app, offline movie downloads, MovieBox alternative",
      },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MobileApplication",
          name: "MovieFlux",
          alternateName: "MoviesFlux",
          fileSize: "17.13 MB",
          operatingSystem: "Android 6.0+, Android TV, Vision+, FireStick",
          applicationCategory: "EntertainmentApplication",
          featureList: "HD movie, TV series and anime streaming; movie details and ratings; downloads for offline watching",
          url: PAGE_URL,
          description: DESC,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          ...(APK_URL ? { downloadUrl: "https://movieflux.lovable.app/get-apk" } : {}),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://movieflux.lovable.app/" },
            { "@type": "ListItem", position: 2, name: "Download App", item: PAGE_URL },
          ],
        }),
      },
    ],
  }),
  component: DownloadPage,
});

const QR =
  "https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=23272f&color=ffffff&data=" +
  encodeURIComponent("https://movieflux.lovable.app/get-apk");

function DownloadPage() {
  const ready = Boolean(APK_URL);
  return (
    <div className="p-4 pb-16 sm:p-6">
      <div className="mx-auto max-w-4xl">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl bg-card p-6 ring-1 ring-border sm:p-10"
        >
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Download <span className="text-gradient">MovieFlux</span> APK — Free Movie App
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Get the latest MovieFlux app for Android phones, tablets FireStick TV and Android TV. Stream movies,
            TV series and anime in HD, download titles to watch offline, browse full movie details
            and ratings — all free.
          </p>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Looking for MoviesFlux APK? The release file is <strong>MoviesFlux.apk</strong>.
            Download it below for Android or Firestick; the app size is 66.58 MB.
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
            <div className="mx-auto rounded-2xl bg-surface p-4 ring-1 ring-border">
              <img src={QR} alt="QR code to download the MovieFlux APK" title="Scan to download MovieFlux" width={200} height={200} className="rounded-lg" />
              <p className="mt-3 text-center text-xs text-muted-foreground">Scan to download</p>
            </div>

            <div className="flex flex-col gap-4">
              <ul className="flex flex-col gap-2 text-sm text-foreground/80">
                {["Free — no subscription or credit card", "Stream movies, TV series & anime in HD", "Download movies & watch offline", "Movie details, ratings & full episode lists"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full gradient-accent">
                      <Check className="h-3 w-3 text-background" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="grid gap-3 sm:grid-cols-2">
                <PlatformCard icon={<Smartphone className="h-6 w-6 text-cyan-accent" />} title="Phones & Tablets" sub="Android APK" />
                <PlatformCard icon={<Tv className="h-6 w-6 text-cyan-accent" />} title="Android TV / Firestick" sub="TV APK" />
              </div>
              {ready ? (
                <a href="/get-apk" download className="mt-2 flex items-center justify-center gap-2 rounded-full gradient-accent px-6 py-3.5 text-sm font-bold text-background transition-transform hover:scale-[1.02]">
                  <Download className="h-5 w-5" /> Download APK
                </a>
              ) : (
                <span className="mt-2 flex items-center justify-center gap-2 rounded-full bg-surface px-6 py-3.5 text-sm font-bold text-muted-foreground ring-1 ring-border">
                  <Download className="h-5 w-5" /> APK coming soon
                </span>
              )}
              <p className="text-xs text-muted-foreground">Version: latest · Size: 66.58 MB · Requires Android 6.0+</p>
            </div>
          </div>
        </motion.section>

        <AdBanner format="728x90" className="mx-auto mt-8" />

        <article className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/80 sm:text-base">
          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">A free movie app for HD streaming and offline watching</h2>
            <p>
              Looking for the best free movie app? MovieFlux brings together everything you need in
              one place: daily trending movies, the most watched TV series and anime, upcoming
              releases, full cast and crew details, ratings from IMDb and Rotten Tomatoes, and
              built-in HD streaming with downloads for offline viewing. Instead of jumping between
              five apps, you get one fast, clean experience on your phone or TV.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">A lightweight MovieBox alternative</h2>
            <p>
              Many viewers search for a MovieBox alternative that is lighter, quicker and less
              cluttered. MovieFlux focuses on speed and discovery: instant search suggestions, every
              season and episode listed for TV shows, smooth HD streaming built right into the app,
              offline movie downloads, movie details and ratings.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-foreground">
                    <th className="py-2 pr-4">Feature</th><th className="py-2 pr-4">MovieFlux</th><th className="py-2">Typical movie apps</th>
                  </tr>
                </thead>
                <tbody>
                  {[["Price", "Free", "Often subscription"], ["Trending & upcoming lists", "Updated daily", "Varies"], ["TV seasons & episodes", "Full lists", "Partial"], ["HD streaming & downloads", "Yes, built in", "Rarely"], ["Android TV / Firestick", "Yes", "Sometimes"]].map((r) => (
                    <tr key={r[0]} className="border-b border-border/60">
                      <td className="py-2 pr-4 font-semibold text-foreground">{r[0]}</td><td className="py-2 pr-4">{r[1]}</td><td className="py-2">{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            {[
              [<Zap key="z" className="h-5 w-5 text-cyan-accent" />, "Fast & smooth streaming", "Optimized playback and quick loading even on slower mobile data."],
              [<ShieldCheck key="s" className="h-5 w-5 text-cyan-accent" />, "Safe install", "Download only from this official page to get the genuine MovieFlux APK."],
              [<Globe key="g" className="h-5 w-5 text-cyan-accent" />, "5 languages", "English, Arabic, French, Spanish and German interface."],
              [<Star key="r" className="h-5 w-5 text-cyan-accent" />, "Ratings & reviews", "IMDb, Rotten Tomatoes and community ratings on every title."],
            ].map(([icon, h, p]) => (
              <div key={h as string} className="rounded-2xl bg-card p-4 ring-1 ring-border">
                <h3 className="flex items-center gap-2 font-semibold text-foreground">{icon}{h}</h3>
                <p className="mt-1 text-sm">{p}</p>
              </div>
            ))}
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">How to download and install the MovieFlux APK</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Tap the <strong>Download APK</strong> button above (or scan the QR code).</li>
              <li>Open the downloaded <em>MovieFlux.apk</em> file from notifications or your Downloads folder.</li>
              <li>If prompted, allow your browser to <strong>install unknown apps</strong>.</li>
              <li>Tap <strong>Install</strong>, then open MovieFlux and start browsing.</li>
            </ol>
            <p className="mt-3">
              On Android TV or Firestick, install the free <em>Downloader</em> app, enter
              movieflux.lovable.app/download and install the APK the same way.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">Movie APK download: Android, Firestick and offline viewing</h2>
            <p>
              Use the Download APK button to get the Android file directly from this page,
              rather than an unrelated movie APK mirror. Install it on your Android phone, tablet,
              Android TV or Firestick, then open MovieFlux to browse movies, TV series and anime.
              Streaming needs an internet connection; offline watching uses a title you have already
              downloaded inside the app. Available titles and download options can vary.
            </p>
            <p className="mt-3">
              If the file will not install, check that the download has finished, that you have free
              storage, and that installation is allowed for the browser or Downloader app you used.
              Only allow unknown-app installation for a source you trust, and turn that permission
              off again afterwards. Updating the app and downloading a movie are separate actions:
              this page supplies the app installer, while movie downloads happen inside MovieFlux.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">Start exploring</h2>
            <p>
              Not ready to install? Browse <Link to="/trending" className="text-cyan-accent hover:underline">trending movies</Link>,{" "}
              <Link to="/upcoming" className="text-cyan-accent hover:underline">upcoming releases</Link>,{" "}
              <Link to="/tv" className="text-cyan-accent hover:underline">TV series</Link> or read our{" "}
              <Link to="/blog" className="text-cyan-accent hover:underline">movie guides</Link> right in your browser.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-bold text-foreground">MovieFlux app — frequently asked questions</h2>
            <div className="space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="rounded-xl bg-card p-4 ring-1 ring-border">
                  <summary className="cursor-pointer font-semibold text-foreground">{q}</summary>
                  <p className="mt-2 text-sm">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}

function PlatformCard({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-left ring-1 ring-border">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-background">{icon}</span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{sub}</span>
      </span>
    </div>
  );
}
