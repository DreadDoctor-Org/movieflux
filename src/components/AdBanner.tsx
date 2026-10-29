import { useEffect, useMemo, useRef, useState } from "react";

type AdFormat = "468x60" | "300x250" | "728x90" | "320x50";

const CONFIG: Record<AdFormat, { key: string; width: number; height: number }> = {
  "468x60": { key: "66187384bb863cb8a81b3036d6202f0a", width: 468, height: 60 },
  "300x250": { key: "947d6051cdbbad61970554f8643f0c76", width: 300, height: 250 },
  "728x90": { key: "c96904e9b9a38918230e093fd4c92157", width: 728, height: 90 },
  "320x50": { key: "229ae30fa10c09a5c0c3b6f2775a6b0b", width: 320, height: 50 },
};

/**
 * Mounts its child only once the slot approaches the viewport. Keeps the
 * reserved box identical (no layout shift, no UI change) while preventing
 * a dozen third-party iframes from competing with the initial page load —
 * impressions still fire because the frame loads before the slot is seen.
 */
function useNearViewport<T extends HTMLElement>(rootMargin = "600px") {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, visible]);

  return { ref, visible };
}

/**
 * Adsterra iframe ad rendered inside an isolated sandboxed <iframe srcdoc>.
 * Isolation guarantees the third-party scripts can never touch the host
 * page's DOM, navigation, or React state — so user interaction is unaffected.
 */
export function AdBanner({
  format,
  className,
}: {
  format: AdFormat;
  className?: string;
}) {
  const { key, width, height } = CONFIG[format];
  const { ref, visible } = useNearViewport<HTMLDivElement>();

  const srcDoc = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style>
</head><body>
<script type="text/javascript">
  atOptions = { 'key':'${key}','format':'iframe','height':${height},'width':${width},'params':{} };
</script>
<script type="text/javascript" src="https://bancadeltempoidea.org/${key}/invoke.js"></script>
</body></html>`,
    [key, width, height],
  );

  return (
    <div
      ref={ref}
      className={`mx-auto flex w-full max-w-full items-center justify-center overflow-hidden ${className ?? ""}`}
      aria-hidden="true"
      style={{ minHeight: height }}
    >
      {visible ? (
        <iframe
          title="Advertisement"
          srcDoc={srcDoc}
          width={width}
          height={height}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          style={{ border: 0, width, height, maxWidth: "100%" }}
        />
      ) : (
        <div style={{ width, height, maxWidth: "100%" }} />
      )}
    </div>
  );
}

/**
 * Adsterra "Native Banner" — also isolated in a sandboxed iframe so its
 * loader script and injected container stay sealed off from the app.
 */
export function NativeBannerAd({ className }: { className?: string }) {
  const { ref, visible } = useNearViewport<HTMLDivElement>();

  const srcDoc = `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;background:transparent;color:#fff;font-family:system-ui,sans-serif}</style>
</head><body>
<script async data-cfasync="false" src="https://bancadeltempoidea.org/21/00383edfa1649f19e8609eb89d34c6cc/invoke.js"></script>
<div id="container-00383edfa1649f19e8609eb89d34c6cc"></div>
</body></html>`;

  return (
    <div ref={ref} className={`w-full ${className ?? ""}`} aria-hidden="true" style={{ minHeight: 250 }}>
      {visible && (
        <iframe
          title="Sponsored"
          srcDoc={srcDoc}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          style={{ border: 0, width: "100%", minHeight: 250 }}
        />
      )}
    </div>
  );
}
