import { useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";
import { loadImaSdk, VAST_TAG_URL } from "@/lib/vast";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Phase = "loading" | "ad" | "content" | "error";

/**
 * Plays a mandatory VAST pre-roll ad (via the Google IMA SDK) and only
 * reveals the YouTube trailer once the ad has finished or failed to load.
 *
 * The trailer never starts until the pre-roll completes. If the ad SDK
 * cannot load (adblock / network), we fail open to the trailer so the user
 * is never permanently blocked.
 */
export function PrerollTrailer({
  youtubeKey,
  title,
  className,
}: {
  youtubeKey: string;
  title?: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const adContainerRef = useRef<HTMLDivElement>(null);
  const contentVideoRef = useRef<HTMLVideoElement>(null);
  const adsManagerRef = useRef<any>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [needsTap, setNeedsTap] = useState(false);
  const startedRef = useRef(false);

  const showContent = () => {
    try {
      adsManagerRef.current?.destroy?.();
    } catch {
      /* ignore */
    }
    adsManagerRef.current = null;
    setPhase("content");
  };

  const start = async () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setNeedsTap(false);
    setPhase("ad");

    try {
      const ima: any = await loadImaSdk();
      const adContainer = adContainerRef.current;
      const contentVideo = contentVideoRef.current;
      const wrap = wrapRef.current;
      if (!ima || !adContainer || !contentVideo || !wrap) return showContent();

      const width = wrap.clientWidth || 640;
      const height = wrap.clientHeight || 360;

      const adDisplayContainer = new ima.AdDisplayContainer(
        adContainer,
        contentVideo,
      );
      adDisplayContainer.initialize();

      const adsLoader = new ima.AdsLoader(adDisplayContainer);

      adsLoader.addEventListener(
        ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED,
        (e: any) => {
          const adsManager = e.getAdsManager(contentVideo);
          adsManagerRef.current = adsManager;
          adsManager.addEventListener(
            ima.AdErrorEvent.Type.AD_ERROR,
            showContent,
          );
          adsManager.addEventListener(
            ima.AdEvent.Type.CONTENT_RESUME_REQUESTED,
            showContent,
          );
          adsManager.addEventListener(
            ima.AdEvent.Type.ALL_ADS_COMPLETED,
            showContent,
          );
          try {
            adsManager.init(width, height, ima.ViewMode.NORMAL);
            adsManager.start();
          } catch {
            showContent();
          }
        },
        false,
      );

      adsLoader.addEventListener(
        ima.AdErrorEvent.Type.AD_ERROR,
        showContent,
        false,
      );

      const req = new ima.AdsRequest();
      req.adTagUrl = VAST_TAG_URL;
      req.linearAdSlotWidth = width;
      req.linearAdSlotHeight = height;
      req.nonLinearAdSlotWidth = width;
      req.nonLinearAdSlotHeight = Math.round(height / 3);
      adsLoader.requestAds(req);

      // Safety net: if nothing happens within 12s, show the trailer.
      window.setTimeout(() => {
        if (startedRef.current && adsManagerRef.current == null) {
          setPhase((p) => (p === "ad" ? "content" : p));
        }
      }, 7000);
    } catch {
      showContent();
    }
  };

  useEffect(() => {
    // Warm up the IMA SDK immediately so the pre-roll can request ads with
    // near-zero delay once playback starts.
    loadImaSdk().catch(() => {});
    // Attempt an automatic (seamless) start. Autoplay policies may block it
    // on mobile — in that case we surface a tap-to-play overlay.
    const t = window.setTimeout(() => {
      if (!startedRef.current) {
        start().catch(() => setNeedsTap(true));
      }
    }, 50);

    // If the ad hasn't visibly started shortly after, offer a manual tap.
    const guard = window.setTimeout(() => {
      if (startedRef.current && phase === "ad" && adsManagerRef.current == null) {
        // still trying — leave it; the 12s net handles hard failures
      }
    }, 4000);

    return () => {
      window.clearTimeout(t);
      window.clearTimeout(guard);
      try {
        adsManagerRef.current?.destroy?.();
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-border ${className ?? ""}`}
    >
      {/* IMA ad + hidden content element (required by the SDK) */}
      {phase !== "content" && (
        <>
          <video
            ref={contentVideoRef}
            className="absolute inset-0 h-full w-full object-contain"
            playsInline
            muted
          />
          <div ref={adContainerRef} className="absolute inset-0 z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-center bg-gradient-to-t from-black/70 to-transparent p-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-white/80">
              Advertisement · trailer starts after this ad
            </span>
          </div>
          {phase === "loading" && !needsTap && (
            <div className="absolute inset-0 z-30 grid place-items-center bg-black/60">
              <Loader2 className="h-8 w-8 animate-spin text-white/80" />
            </div>
          )}
          {needsTap && (
            <button
              type="button"
              onClick={() => {
                startedRef.current = false;
                start();
              }}
              className="absolute inset-0 z-30 grid place-items-center bg-black/70"
              aria-label="Play"
            >
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-black">
                <Play className="h-7 w-7 fill-current" />
              </span>
            </button>
          )}
        </>
      )}

      {phase === "content" && (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeKey}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title ? `${title} trailer` : "Trailer"}
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
        />
      )}
    </div>
  );
}
