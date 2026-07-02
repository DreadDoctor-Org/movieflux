import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Star, Loader2, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/lib/use-user";
import { useI18n } from "@/lib/i18n";

interface Comment {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}
interface Rating {
  user_id: string;
  rating: number;
}

export function RatingsComments({
  type,
  tmdbId,
}: {
  type: "movie" | "tv";
  tmdbId: number;
}) {
  const { t } = useI18n();
  const { user } = useUser();
  const qc = useQueryClient();
  const keyBase = ["engagement", type, tmdbId] as const;

  const { data: ratings } = useQuery({
    queryKey: [...keyBase, "ratings"],
    queryFn: async (): Promise<Rating[]> => {
      const { data, error } = await supabase
        .from("movie_ratings")
        .select("user_id, rating")
        .eq("tmdb_id", tmdbId)
        .eq("media_type", type);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: comments } = useQuery({
    queryKey: [...keyBase, "comments"],
    queryFn: async (): Promise<{ list: Comment[]; names: Record<string, string> }> => {
      const { data, error } = await supabase
        .from("movie_comments")
        .select("id, user_id, content, created_at")
        .eq("tmdb_id", tmdbId)
        .eq("media_type", type)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const list = (data ?? []) as Comment[];
      const ids = [...new Set(list.map((c) => c.user_id))];
      const names: Record<string, string> = {};
      if (ids.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("id, display_name")
          .in("id", ids);
        for (const p of profs ?? [])
          names[p.id] = (p as { display_name?: string }).display_name || "User";
      }
      return { list, names };
    },
  });

  const avg = useMemo(() => {
    if (!ratings?.length) return null;
    return (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1);
  }, [ratings]);
  const myRating = ratings?.find((r) => r.user_id === user?.id)?.rating ?? 0;

  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const submitRating = async (value: number) => {
    if (!user) return;
    setBusy(true);
    await supabase.from("movie_ratings").upsert(
      { user_id: user.id, tmdb_id: tmdbId, media_type: type, rating: value },
      { onConflict: "user_id,tmdb_id,media_type" },
    );
    await qc.invalidateQueries({ queryKey: [...keyBase, "ratings"] });
    setBusy(false);
  };

  const postComment = async () => {
    const content = text.trim();
    if (!user || content.length < 2 || content.length > 1000) return;
    setBusy(true);
    await supabase
      .from("movie_comments")
      .insert({ user_id: user.id, tmdb_id: tmdbId, media_type: type, content });
    setText("");
    await qc.invalidateQueries({ queryKey: [...keyBase, "comments"] });
    setBusy(false);
  };

  const deleteComment = async (id: string) => {
    setBusy(true);
    await supabase.from("movie_comments").delete().eq("id", id);
    await qc.invalidateQueries({ queryKey: [...keyBase, "comments"] });
    setBusy(false);
  };

  return (
    <div className="mt-10 max-w-3xl">
      <h2 className="mb-3 text-lg font-bold">{t("Ratings & Reviews")}</h2>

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

        {user ? (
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
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            <Link to="/auth" className="font-semibold text-cyan-accent underline">
              {t("Sign in")}
            </Link>{" "}
            {t("to rate and review this title.")}
          </p>
        )}
      </div>

      {/* Comments */}
      <div className="mt-6">
        <h3 className="mb-3 text-base font-bold">
          {t("Comments")} ({comments?.list.length ?? 0})
        </h3>

        {user ? (
          <div className="mb-5 flex gap-2">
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
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {t("Post")}
            </button>
          </div>
        ) : null}

        <ul className="flex flex-col gap-3">
          {comments?.list.map((c) => (
            <li
              key={c.id}
              className="rounded-xl border border-border bg-surface/40 p-3"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {comments.names[c.user_id] ?? "User"}
                </span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {new Date(c.created_at).toLocaleDateString()}
                  {c.user_id === user?.id && (
                    <button
                      onClick={() => deleteComment(c.id)}
                      aria-label="Delete comment"
                      className="text-muted-foreground hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-foreground/90">
                {c.content}
              </p>
            </li>
          ))}
          {!comments?.list.length && (
            <li className="text-sm text-muted-foreground">
              {t("Be the first to comment.")}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
