// VAST pre-roll configuration + Google IMA SDK loader.
//
// We use the Google Interactive Media Ads (IMA) HTML5 SDK to play a VAST
// pre-roll ad before any trailer/preview plays. The SDK is script-loaded
// once and cached; consumers await `loadImaSdk()` before requesting ads.

export const VAST_TAG_URL =
  "https://windy-imagination.com/dxmaFbz.dlGmNjvqZ-GqUj/je/mg9Xu-ZQUGlmkLPQTxcExoOSDXge0cNdDpkKtLN_z/EN4HOjDDQP1QMGyHZws/aOWG1PpKdcDS0QxR";

const IMA_SDK_SRC = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";

declare global {
  interface Window {
    google?: { ima?: unknown };
  }
}

let imaPromise: Promise<unknown> | null = null;

export function warmImaSdk() {
  if (typeof window === "undefined") return;
  const run = () => loadImaSdk().catch(() => undefined);
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(run, { timeout: 1500 });
  } else {
    globalThis.setTimeout(run, 1);
  }
}

/**
 * Loads the Google IMA SDK exactly once. Resolves with the `google.ima`
 * namespace, or rejects if the SDK cannot be loaded (adblock / offline).
 */
export function loadImaSdk(): Promise<unknown> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.google?.ima) return Promise.resolve(window.google.ima);
  if (imaPromise) return imaPromise;

  imaPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${IMA_SDK_SRC}"]`,
    );
    const onReady = () => {
      if (window.google?.ima) resolve(window.google.ima);
      else reject(new Error("IMA SDK loaded but google.ima missing"));
    };
    if (existing) {
      existing.addEventListener("load", onReady);
      existing.addEventListener("error", () => reject(new Error("IMA SDK failed")));
      if (window.google?.ima) resolve(window.google.ima);
      return;
    }
    const s = document.createElement("script");
    s.src = IMA_SDK_SRC;
    s.async = true;
    s.onload = onReady;
    s.onerror = () => {
      imaPromise = null;
      reject(new Error("IMA SDK failed to load"));
    };
    document.head.appendChild(s);
  });

  return imaPromise;
}
