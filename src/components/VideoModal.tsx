import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function VideoModal({
  videoKey,
  title,
  onClose,
}: {
  videoKey: string | null;
  title?: string;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {videoKey && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 p-4 backdrop-blur"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute -top-10 right-0 grid h-9 w-9 place-items-center rounded-full bg-surface ring-1 ring-border transition-colors hover:bg-accent"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-video overflow-hidden rounded-xl ring-1 ring-border">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
                title={title || "Trailer"}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
