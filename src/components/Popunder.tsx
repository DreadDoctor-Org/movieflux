import { useEffect } from "react";

/**
 * HilltopAds popunder. Mounted once from the shared root shell so the network
 * keeps its configured click behavior on every route, not just the homepage.
 * A module/data-attribute guard guarantees exactly one script element for the
 * whole session (SPA navigations never mount a second copy), and the script
 * is intentionally never removed on unmount.
 */
const POPUNDER_SRC =
  "https://windy-imagination.com/c/Dj9_6.bo2M5SlLSSW/Qv9ZNCzHUby_M/jOU/1qM_yG0F3KNvTLI/yFN/TfUo3F";

export function Popunder() {
  useEffect(() => {
    if (document.querySelector('script[data-hilltop-popunder="1"]')) return;
    const script = document.createElement("script");
    script.dataset.hilltopPopunder = "1";
    Object.assign(script, { settings: {} });
    script.src = POPUNDER_SRC;
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";
    document.body.appendChild(script);
  }, []);

  return null;
}
