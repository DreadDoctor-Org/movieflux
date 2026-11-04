import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Loader2, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import {
  rateTitleAnon,
  postCommentAnon,
  deleteCommentAnon,
} from "@/lib/engagement.functions";

interface Comment {
  id: string;
  device_id: string | null;
  author_name: string | null;
  content: string;
  created_at: string;
}
interface Rating {
  device_id: string | null;
  rating: number;
}

function getDeviceId() {
  const k = "mf_device_id";
  let id = localStorage.getItem(k);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(k, id);
  }
  return id;
}

export function RatingsComments({
  type,
  tmdbId,
}: {
  type: "movie" | "tv";
  tmdbId: number;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const keyBase = ["engagement", type, tmdbId] as const;
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    setDeviceId(getDeviceId());
    setName(localStorage.getItem("mf_comment_name") ?? "");
  }, []);

  const { data: ratings } = useQuery({
    queryKey: [...keyBase, "ratings"],
    queryFn: async (): Promise<Rating[]> => {
      const { data, error } = await supabase
        .from("movie_ratings")
        .select("device_id, rating")
        .eq("tmdb_id", tmdbId)
        .eq("media_type", type);
      if (error) throw error;
      return (data ?? []) as Rating[];
    },
  });

  const { data: comments } = useQuery({
    queryKey: [...keyBase, "comments"],
    queryFn: async (): Promise<Comment[]> => {
      const { data, error } = await supabase
        .from("movie_comments")
        .select("id, device_id, author_name, content, created_at")
        .eq("tmdb_id", tmdbId)
        .eq("media_type", type)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Comment[];
    },
  });

  const avg = useMemo(() => {
    if (!ratings?.length) return null;
    return (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1);
  }, [ratings]);
  const myRating = ratings?.find((r) => deviceId && r.device_id === deviceId)?.rating ?? 0;

  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const submitRating = async (value: number) => {
    if (!deviceId) return;
    setBusy(true);
    try {
      await rateTitleAnon({ data: { deviceId, tmdbId, type, rating: value } });
      await qc.invalidateQueries({ queryKey: [...keyBase, "ratings"] });
    } finally {
      setBusy(false);
    }
  };

  const postComment = async () => {
    const content = text.trim();
    if (!deviceId || content.length < 2 || content.length > 1000) return;
    setBusy(true);
    try {
      const n = name.trim().slice(0, 40);
      localStorage.setItem("mf_comment_name", n);
      await postCommentAnon({
        data: { deviceId, tmdbId, type, content, name: n || undefined },
      });
      setText("");
      await qc.invalidateQueries({ queryKey: [...keyBase, "comments"] });
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (id: string) => {
    if (!deviceId) return;
    setBusy(true);
    try {
      await deleteCommentAnon({ data: { deviceId, id } });
      await qc.invalidateQueries({ queryKey: [...keyBase, "comments"] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-10 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-7">
      <h2 className="heading-accent mb-3 text-lg font-bold">{t("Ratings & Reviews")}</h2>

      <div className="rounded-2xl border border-border bg-surface/50 p-4">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-2xl font-extrabold">
            <Star className="h-6 w-6 fill-green-accent text-green-accent" />
            {avg ?? "—"}
          </span>
          <span className="text-sm text-muted-foreground">
            {ratings?.length
              ? `${ratings.length} ${t("user ratings")}`
              : t("No ratings yet")}
          </span>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold">{t("Your rating")}</p>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                disabled={busy}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onClick={() => submitRating(n)}
                aria-label={`Rate ${n}`}
                className="p-0.5 disabled:opacity-50"
              >
                <Star
                  className={`h-6 w-6 transition-colors ${
                    n <= (hover || myRating)
                      ? "fill-green-accent text-green-accent"
                      : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="mb-3 text-base font-bold">
          {t("Comments")} ({comments?.length ?? 0})
        </h3>

        <div className="mb-5 flex flex-col gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder={t("Your name (optional)")}
            className="rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-cyan-accent sm:max-w-xs"
          />
          <div className="flex gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              rows={2}
              placeholder={t("Share your thoughts…")}
              className="flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-cyan-accent"
            />
            <button
              onClick={postComment}
              disabled={busy || text.trim().length < 2}
              className="flex items-center gap-2 self-end rounded-xl gradient-accent px-4 py-2 text-sm font-bold text-background disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {t("Post")}
            </button>
          </div>
        </div>

        <ul className="flex flex-col gap-3">
          {comments?.map((c) => (
            <li key={c.id} className="rounded-xl border border-border bg-surface/40 p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold">{c.author_name || t("Guest")}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {new Date(c.created_at).toLocaleDateString()}
                  {deviceId && c.device_id === deviceId && (
                    <button
                      onClick={() => deleteComment(c.id)}
                      aria-label="Delete comment"
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-foreground/90">{c.content}</p>
            </li>
          ))}
          {!comments?.length && (
            <li className="text-sm text-muted-foreground">{t("Be the first to comment.")}</li>
          )}
        </ul>
      </div>
    </div>
  );
}
