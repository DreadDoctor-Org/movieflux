import { pageHead } from "@/lib/seo";
import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getPostById, isAdmin, savePost } from "@/lib/blog.functions";
import { useUser } from "@/lib/use-user";

export const Route = createFileRoute("/blog/admin/$id")({
  head: ({ params }) => pageHead("Edit Article — MovieFlux", "Restricted MovieFlux article editor for administrators.", `/blog/admin/${params.id}`, false),
  component: BlogEditor,
});

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 90);

interface Form {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  cover_alt: string;
  cover_title: string;
  keywords: string;
  tags: string;
  status: "draft" | "published";
}

const EMPTY: Form = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image: "",
  cover_alt: "",
  cover_title: "",
  keywords: "",
  tags: "",
  status: "draft",
};

function BlogEditor() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const { user, loading } = useUser();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const checkAdmin = useServerFn(isAdmin);
  const fetchPost = useServerFn(getPostById);
  const persist = useServerFn(savePost);

  const admin = useQuery({
    queryKey: ["blog", "is-admin", user?.id],
    queryFn: () => checkAdmin(),
    enabled: !!user,
  });

  const post = useQuery({
    queryKey: ["blog", "post", id],
    queryFn: () => fetchPost({ data: { id } }),
    enabled: !isNew && admin.data === true,
  });

  const [form, setForm] = useState<Form>(EMPTY);

  useEffect(() => {
    const p = post.data;
    if (!p) return;
    setForm({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt ?? "",
      content: p.content,
      cover_image: p.cover_image ?? "",
      cover_alt: p.cover_alt ?? "",
      cover_title: p.cover_title ?? "",
      keywords: p.keywords.join(", "),
      tags: p.tags.join(", "),
      status: p.status === "published" ? "published" : "draft",
    });
  }, [post.data]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: () =>
      persist({
        data: {
          ...(isNew ? {} : { id }),
          title: form.title,
          slug: form.slug || slugify(form.title),
          excerpt: form.excerpt,
          content: form.content,
          cover_image: form.cover_image,
          cover_alt: form.cover_alt,
          cover_title: form.cover_title,
          keywords: form.keywords.split(",").map((s) => s.trim()).filter(Boolean),
          tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
          status: form.status,
        },
      }),
    onSuccess: () => {
      toast.success("Article saved");
      qc.invalidateQueries({ queryKey: ["blog"] });
      navigate({ to: "/blog/admin" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) return <div className="p-10 text-muted-foreground">Loading…</div>;
  if (!user)
    return (
      <div className="p-10">
        <p className="text-muted-foreground">Sign in with the admin account to edit articles.</p>
        <Link to="/admin/login" className="mt-3 inline-block text-cyan-accent underline">
          Go to admin sign in
        </Link>
      </div>
    );
  if (admin.isLoading) return <div className="p-10 text-muted-foreground">Checking access…</div>;
  if (admin.data !== true)
    return <div className="p-10 text-muted-foreground">You do not have admin access.</div>;

  const field =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-cyan-accent";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link to="/blog/admin" className="text-sm text-cyan-accent hover:underline">
        ← Back to admin
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-foreground">
        {isNew ? "New article" : "Edit article"}
      </h1>

      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <label className="block">
          <span className="text-xs text-muted-foreground">Title</span>
          <input
            className={field}
            value={form.title}
            required
            onChange={(e) => {
              const v = e.target.value;
              setForm((f) => ({
                ...f,
                title: v,
                slug: isNew && !f.slug ? slugify(v) : f.slug,
              }));
            }}
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted-foreground">Slug (lowercase words, dashes)</span>
          <input
            className={field}
            value={form.slug}
            required
            onChange={(e) => set("slug", slugify(e.target.value))}
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted-foreground">Excerpt / meta description</span>
          <textarea
            className={field}
            rows={2}
            value={form.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block sm:col-span-3">
            <span className="text-xs text-muted-foreground">Cover image URL</span>
            <input
              className={field}
              value={form.cover_image}
              onChange={(e) => set("cover_image", e.target.value)}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs text-muted-foreground">Image alt text</span>
            <input
              className={field}
              value={form.cover_alt}
              onChange={(e) => set("cover_alt", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-xs text-muted-foreground">Image title text</span>
            <input
              className={field}
              value={form.cover_title}
              onChange={(e) => set("cover_title", e.target.value)}
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs text-muted-foreground">Keywords (comma separated)</span>
          <input
            className={field}
            value={form.keywords}
            onChange={(e) => set("keywords", e.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted-foreground">Tags (comma separated)</span>
          <input className={field} value={form.tags} onChange={(e) => set("tags", e.target.value)} />
        </label>

        <label className="block">
          <span className="text-xs text-muted-foreground">Content (Markdown supported)</span>
          <textarea
            className={`${field} font-mono`}
            rows={20}
            value={form.content}
            onChange={(e) => set("content", e.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-xs text-muted-foreground">Status</span>
          <select
            className={field}
            value={form.status}
            onChange={(e) => set("status", e.target.value as "draft" | "published")}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-lg bg-cyan-accent px-4 py-2 text-sm font-semibold text-background disabled:opacity-50"
        >
          {save.isPending ? "Saving…" : "Save article"}
        </button>
      </form>
    </div>
  );
}
