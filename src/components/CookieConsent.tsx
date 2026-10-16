import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie } from "lucide-react";

const KEY = "mf-cookie-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      /* storage blocked — stay hidden */
    }
  }, []);

  const decide = (value: "accepted" | "declined") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-2 bottom-2 z-[60] mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 p-3 shadow-2xl backdrop-blur sm:inset-x-6 sm:p-5"
        >
          <div className="flex flex-col gap-2 sm:gap-3 sm:flex-row sm:items-center">
            <Cookie className="hidden h-6 w-6 shrink-0 sm:block text-cyan-accent" />
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              We use cookies to keep you signed in, remember your watchlist and
              measure ad performance. See our{" "}
              <Link to="/cookie-policy" className="text-cyan-accent underline">
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link to="/privacy-policy" className="text-cyan-accent underline">
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => decide("declined")}
                className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                Decline
              </button>
              <button
                onClick={() => decide("accepted")}
                className="rounded-full gradient-accent px-5 py-2 text-xs font-bold text-background transition-transform hover:scale-105"
              >
                Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
