import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Loader2, User as UserIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/lib/use-user";

export const Route = createFileRoute("/profile")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "My Profile — MovieFlux" },
      {
        name: "description",
        content: "Manage your MovieFlux profile, avatar, username, email and password.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Username cannot be empty").max(60),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .url("Enter a valid image URL")
    .or(z.literal("")),
});

function ProfilePage() {
  const { user, loading } = useUser();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email ?? "");
    supabase
      .from("profiles")
      .select("display_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setDisplayName(data?.display_name ?? "");
        setAvatarUrl(data?.avatar_url ?? "");
      });
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const parsed = profileSchema.safeParse({ displayName, avatarUrl });
    if (!parsed.success) {
      setErr(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: parsed.data.displayName,
          avatar_url: parsed.data.avatarUrl || null,
        })
        .eq("id", user.id);
      if (error) throw error;
      setMsg("Profile updated.");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update profile");
    } finally {
      setBusy(false);
    }
  };

  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const parsed = z.string().trim().email("Enter a valid email").safeParse(email);
    if (!parsed.success) {
      setErr(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: parsed.data });
      if (error) throw error;
      setMsg("Confirmation sent to your new email address.");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update email");
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const parsed = z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72)
      .safeParse(password);
    if (!parsed.success) {
      setErr(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: parsed.data });
      if (error) throw error;
      setPassword("");
      setMsg("Password updated.");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update password");
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-cyan-accent";
  const cardCls = "rounded-2xl border border-border bg-card p-5 sm:p-6";
  const btnCls =
    "flex items-center justify-center gap-2 rounded-xl gradient-accent px-5 py-2.5 text-sm font-bold text-background transition-transform hover:scale-[1.01] disabled:opacity-60";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">My Profile</h1>

      {(msg || err) && (
        <p className={`mb-4 text-sm ${err ? "text-red-400" : "text-green-accent"}`}>
          {err ?? msg}
        </p>
      )}

      <div className="flex flex-col gap-6">
        <form onSubmit={saveProfile} className={cardCls}>
          <div className="mb-4 flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar preview"
                className="h-16 w-16 rounded-full object-cover ring-1 ring-border"
                onError={(ev) => {
                  (ev.target as HTMLImageElement).style.visibility = "hidden";
                }}
              />
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-full gradient-accent text-background">
                <UserIcon className="h-7 w-7" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="text-lg font-bold">Profile details</h2>
              <p className="text-sm text-muted-foreground">Username and profile image</p>
            </div>
          </div>

          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Username
          </label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Username"
            maxLength={60}
            className={`${inputCls} mb-3`}
          />

          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Profile image URL
          </label>
          <input
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…/avatar.jpg"
            className={`${inputCls} mb-4`}
          />

          <button type="submit" disabled={busy} className={btnCls}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Save profile
          </button>
        </form>

        <form onSubmit={saveEmail} className={cardCls}>
          <h2 className="mb-1 text-lg font-bold">Email</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Changing your email requires confirmation.
          </p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={`${inputCls} mb-4`}
          />
          <button type="submit" disabled={busy} className={btnCls}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Update email
          </button>
        </form>

        <form onSubmit={savePassword} className={cardCls}>
          <h2 className="mb-1 text-lg font-bold">Password</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Choose a new password (at least 8 characters).
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            className={`${inputCls} mb-4`}
          />
          <button type="submit" disabled={busy} className={btnCls}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Update password
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
