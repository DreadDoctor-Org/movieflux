import { pageHead } from "@/lib/seo";
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useUser } from "@/lib/use-user";

const ADMIN_EMAIL = "ianwafulamukanda@gmail.com";

export const Route = createFileRoute("/admin/login")({
  ssr: false,
  head: () => pageHead("Admin Sign In \u2014 MovieFlux", "Restricted MovieFlux administrator sign-in for article management.", "/admin/login", false),
  component: AdminLogin,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

function AdminLogin() {
  const navigate = useNavigate();
  const { user, loading } = useUser();

  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // password change (after sign in)
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const field =
    "w-full rounded-xl border border-border bg-surface py-3 pl-10 pr-4 text-sm outline-none focus:border-cyan-accent";

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setErr(parsed.error.issues[0].message);
      return;
    }
    if (parsed.data.email.toLowerCase() !== ADMIN_EMAIL) {
      setErr("This page is for the site owner account only.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (error) throw error;
      navigate({ to: "/blog/admin" });
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setErr(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/admin/login`,
    });
    if (result.error) setErr("Google sign-in failed. Please try again.");
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (newPw.length < 8) {
      setErr("New password must be at least 8 characters");
      return;
    }
    setPwBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPw,
        ...(currentPw ? { current_password: currentPw } : {}),
      } as Parameters<typeof supabase.auth.updateUser>[0]);
      if (error) throw error;
      setMsg("Password updated. Use it next time you sign in.");
      setCurrentPw("");
      setNewPw("");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update the password");
    } finally {
      setPwBusy(false);
    }
  };

  const signedInAsAdmin = !!user && user.email?.toLowerCase() === ADMIN_EMAIL;

  if (loading) return <div className="p-10 text-muted-foreground">Loading…</div>;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl gradient-accent">
            <ShieldCheck className="h-6 w-6 text-background" />
          </span>
          <h1 className="text-2xl font-extrabold text-foreground">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Owner-only access to write and manage MovieFlux articles.
          </p>
        </div>

        {err && <p className="mb-3 text-sm text-red-400">{err}</p>}
        {msg && <p className="mb-3 text-sm text-green-accent">{msg}</p>}

        {signedInAsAdmin ? (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-surface p-4 text-sm text-muted-foreground">
              Signed in as <span className="text-foreground">{user!.email}</span>
            </div>
            <button
              onClick={() => navigate({ to: "/blog/admin" })}
              className="w-full rounded-xl gradient-accent py-3 text-sm font-bold text-background"
            >
              Open blog manager
            </button>

            <form onSubmit={changePassword} className="space-y-3 border-t border-border pt-5">
              <p className="text-sm font-semibold text-foreground">Change password</p>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  className={field}
                  placeholder="Current password"
                  autoComplete="current-password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  className={field}
                  placeholder="New password"
                  autoComplete="new-password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={pwBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold text-foreground hover:bg-surface disabled:opacity-60"
              >
                {pwBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </button>
            </form>

            <button
              onClick={async () => {
                await supabase.auth.signOut();
                setMsg("Signed out.");
              }}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        ) : (
          <>
            {user && (
              <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                You are signed in as {user.email}, which is not the owner account.{" "}
                <button
                  className="underline"
                  onClick={async () => {
                    await supabase.auth.signOut();
                  }}
                >
                  Sign out
                </button>
              </p>
            )}

            <button
              onClick={google}
              className="mb-4 flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface py-3 text-sm font-semibold transition-colors hover:bg-accent"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4.1-5.5 4.1-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 6.9 2 2.8 6.1 2.8 11.2S6.9 20.4 12 20.4c6.1 0 8.4-4.3 8.4-6.5 0-.4 0-.8-.1-1.1H12z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={signIn} className="flex flex-col gap-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  className={field}
                  placeholder="Admin email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  className={field}
                  placeholder="Password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl gradient-accent py-3 text-sm font-bold text-background disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign in
              </button>
            </form>
          </>
        )}

        <p className="mt-5 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
