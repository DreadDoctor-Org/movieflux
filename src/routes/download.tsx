import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Smartphone, Tv, Download, Check } from "lucide-react";
import { DOWNLOAD_URL } from "@/lib/nav";

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: "Download App — MovieFlux" },
      {
        name: "description",
        content:
          "Download the MovieFlux app for phones, tablets, and Android TV. Stream anywhere.",
      },
    ],
  }),
  component: DownloadPage,
});

const QR =
  "https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=23272f&color=ffffff&data=" +
  encodeURIComponent(DOWNLOAD_URL);

function DownloadPage() {
  return (
    <div className="p-4 pb-16 sm:p-6">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl bg-card p-6 ring-1 ring-border sm:p-10"
        >
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Get the <span className="text-gradient">MovieFlux</span> App
          </h1>
          <p className="mt-2 max-w-lg text-muted-foreground">
            Stream movies and TV series on the go. Download free, sign in, and
            pick up right where you left off.
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
            <div className="mx-auto rounded-2xl bg-surface p-4 ring-1 ring-border">
              <img
                src={QR}
                alt="Scan to download MovieFlux"
                width={200}
                height={200}
                className="rounded-lg"
              />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Scan to download
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <ul className="flex flex-col gap-2 text-sm text-foreground/80">
                {[
                  "4K streaming & offline downloads",
                  "Personalized watchlist across devices",
                  "Free, no credit card required",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full gradient-accent">
                      <Check className="h-3 w-3 text-background" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="grid gap-3 sm:grid-cols-2">
                <PlatformCard
                  icon={<Smartphone className="h-6 w-6 text-cyan-accent" />}
                  title="Phones & Tablets"
                  sub="iOS & Android"
                />
                <PlatformCard
                  icon={<Tv className="h-6 w-6 text-cyan-accent" />}
                  title="Android TV"
                  sub="TV APK"
                />
              </div>

              <a
                href={DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 rounded-full gradient-accent px-6 py-3.5 text-sm font-bold text-background transition-transform hover:scale-[1.02]"
              >
                <Download className="h-5 w-5" />
                Download Now
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function PlatformCard({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <button className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-left ring-1 ring-border transition-colors hover:bg-accent">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-background">
        {icon}
      </span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{sub}</span>
      </span>
    </button>
  );
}
