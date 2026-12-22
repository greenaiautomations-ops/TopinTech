import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { AdminApp } from "@topintech/nexa-widget/admin";
import "@topintech/nexa-widget/admin/style.css";
import "./admin-overrides.css";

// NEXA's admin dashboard, mounted inside Top in Tech's own site so one
// sign-in covers both. This page owns the sign-in gate; once signed in,
// it hands the site's existing Supabase client (already pointed at the
// project NEXA's tables live in) to NEXA's AdminApp, which checks the
// signed-in user against nexa_admins itself.
//
// Not meant to be framed by anyone, and not for search engines — belt and
// braces with the same headers set in vercel.json (which apply even before
// this component's JS runs, so they're what actually protects a crawler or
// a framing attempt; this tag just mirrors that in markup).
function NoIndexNoFrame() {
  return (
    <Helmet>
      <meta name="robots" content="noindex, nofollow, noarchive" />
    </Helmet>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <div style={styles.page}>
      <form style={styles.card} onSubmit={submit}>
        <h1 style={styles.title}>Admin sign in</h1>
        <p style={styles.subtitle}>Top in Tech &middot; assistant dashboard</p>
        <label style={styles.label}>
          Email
          <input
            style={styles.input}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label style={styles.label}>
          Password
          <input
            style={styles.input}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.button} type="submit" disabled={busy}>
          {busy ? "Signing in\u2026" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <>
        <NoIndexNoFrame />
        <div style={styles.page} />
      </>
    );
  }

  if (!session) {
    return (
      <>
        <NoIndexNoFrame />
        <SignIn />
      </>
    );
  }

  return (
    <>
      <NoIndexNoFrame />
      <AdminApp tenantId="topintech" supabase={supabase} />
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--paper, #f4f7fb)",
    fontFamily: "Inter, Arial, sans-serif",
    color: "var(--ink, #10213e)",
  },
  card: {
    width: 360,
    background: "#fff",
    border: "1px solid var(--line, #dce3ed)",
    borderRadius: 16,
    padding: 32,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  title: { margin: 0, fontFamily: "Sora, Arial, sans-serif" },
  subtitle: { margin: "-8px 0 0", color: "var(--muted-ink, #56647a)" },
  label: { display: "flex", flexDirection: "column", gap: 6, fontSize: 14 },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--line, #dce3ed)",
    fontSize: 15,
  },
  button: {
    padding: "10px 16px",
    borderRadius: 999,
    border: "none",
    background: "var(--blue, #1f6fff)",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  error: { color: "#b42318", fontSize: 14, margin: 0 },
};
