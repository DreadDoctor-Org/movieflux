import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  deletePost,
  generateArticles,
  isAdmin,
  listAllPosts,
  setPostStatus,
} from "@/lib/blog.functions";
import { useUser } from "@/lib/use-user";

export const Route = createFileRoute("/blog/admin/")({
  head: () => pageHead("Blog Administration \u2014 MovieFlux", "Restricted article publishing and editing workspace for MovieFlux administrators.", "/blog/admin", false),
  component: BlogAdmin,
});

function BlogAdmin() {
  const { user, loading } = useUser();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const checkAdmin = useServerFn(isAdmin);
  const fetchPosts = useServerFn(listAllPosts);
  const toggleStatus = useServerFn(setPostStatus);
  const removePost = useServerFn(deletePost);
  const autoGen = useServerFn(generateArticles);

  const admin = useQuery({
    queryKey: ["blog", "is-admin", user?.id],
    queryFn: () => checkAdmin(),
    enabled: !!user,
  });

  const posts = useQuery({
    queryKey: ["blog", "all"],
    queryFn: () => fetchPosts(),
    enabled: admin.data === true,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["blog"] });
  };

  const statusMutation = useMutation({
    mutationFn: (v: { id: string; status: "draft" | "published" }) => toggleStatus({ data: v }),
    onSuccess: () => {
      toast.success("Status updated");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removePost({ data: { id } }),
    onSuccess: () => {
      toast.success("Article deleted");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const generateMutation = useMutation({
    mutationFn: () => autoGen(),
    onSuccess: (r) => {
      toast.success(`${r.created} article(s) generated`);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) return <div className="p-10 text-muted-foreground">Loading…</div>;

  if (!user) {
    return (
      <div className="p-10">
        <p className="text-muted-foreground">Sign in with the admin account to manage the blog.</p>
        <Link to="/admin/login" className="mt-3 inline-block text-cyan-accent underline">
          Go to admin sign in
        </Link>
      </div>
    );
  }

  if (admin.isLoading) return <div className="p-10 text-muted-foreground">Checking access…</div>;

  if (admin.data !== true) {
    return <div className="p-10 text-muted-foreground">You do not have admin access.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">Blog admin</h1>
        <div className="flex gap-2">
          <button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            className="rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-surface disabled:opacity-50"
          >
            {generateMutation.isPending ? "Generating…" : "Auto-generate articles"}
          </button>
          <button
            onClick={() => navigate({ to: "/blog/admin/$id", params: { id: "new" } })}
            className="rounded-lg bg-cyan-accent px-3 py-2 text-sm font-semibold text-background"
          >
            New article
          </button>
        </div>
      </div>

      {posts.isLoading ? (
        <p className="text-muted-foreground">Loading articles…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface/60 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Title</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(posts.data ?? []).map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-3 py-2 text-foreground">
                    <Link
                      to="/blog/admin/$id"
                      params={{ id: p.id }}
                      className="hover:text-cyan-accent"
                    >
                      {p.title}
                    </Link>
                    <div className="text-xs text-muted-foreground">/{p.slug}</div>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{p.source}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        p.status === "published"
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          statusMutation.mutate({
                            id: p.id,
                            status: p.status === "published" ? "draft" : "published",
                          })
                        }
                        className="rounded border border-border px-2 py-1 text-xs text-foreground hover:bg-surface"
                      >
                        {p.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <Link
                        to="/blog/admin/$id"
                        params={{ id: p.id }}
                        className="rounded border border-border px-2 py-1 text-xs text-foreground hover:bg-surface"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${p.title}"?`)) deleteMutation.mutate(p.id);
                        }}
                        className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(posts.data ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                    No articles yet — create one or auto-generate from trending titles.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
