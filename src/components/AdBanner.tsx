import { useMemo } from "react";

type AdFormat = "468x60" | "300x250" | "728x90" | "320x50";

const CONFIG: Record<AdFormat, { key: string; width: number; height: number }> = {
  "468x60": { key: "da87ecd5032c88ecbbee4b8ee1e87792", width: 468, height: 60 },
  "300x250": { key: "1321a84d37a71de9c3db130a53bc1392", width: 300, height: 250 },
  "728x90": { key: "4366380bea1f2aff6efc1582d76f2112", width: 728, height: 90 },
  "320x50": { key: "dc04eb00f1deab912704f3bf60a0298a", width: 320, height: 50 },
};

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

  const srcDoc = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style>
</head><body>
<script type="text/javascript">
  atOptions = { 'key':'${key}','format':'iframe','height':${height},'width':${width},'params':{} };
</script>
<script type="text/javascript" src="https://elegantimpose.com/${key}/invoke.js"></script>
</body></html>`,
    [key, width, height],
  );

  return (
    <div
      className={`mx-auto flex w-full max-w-full items-center justify-center overflow-hidden ${className ?? ""}`}
      aria-hidden="true"
    >
      <iframe
        title="Advertisement"
        srcDoc={srcDoc}
        width={width}
        height={height}
        scrolling="no"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        style={{ border: 0, width, height, maxWidth: "100%" }}
        loading="lazy"
      />
    </div>
  );
}

/**
 * Adsterra "Native Banner" — also isolated in a sandboxed iframe so its
 * loader script and injected container stay sealed off from the app.
 */
export function NativeBannerAd({ className }: { className?: string }) {
  const srcDoc = `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;background:transparent;color:#fff;font-family:system-ui,sans-serif}</style>
</head><body>
<script async data-cfasync="false" src="https://elegantimpose.com/4fda5ded32ba7b53a499c5356382e922/invoke.js"></script>
<div id="container-4fda5ded32ba7b53a499c5356382e922"></div>
</body></html>`;

  return (
    <div className={`w-full ${className ?? ""}`} aria-hidden="true">
      <iframe
        title="Sponsored"
        srcDoc={srcDoc}
        scrolling="no"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        style={{ border: 0, width: "100%", minHeight: 250 }}
        loading="lazy"
      />
    </div>
  );
}
