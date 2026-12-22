import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// NEXA's admin dashboard, mounted inside Top in Tech's own site so one
// sign-in covers both. This page owns the sign-in gate; once signed in,
// it hands the site's existing Supabase client (already pointed at the
// project NEXA's tables live in) to NEXA's AdminApp, which checks the
// signed-in user against nexa_admins itself.
//
// AdminApp import is commented out until NEXA ships it as an installable
// package (agreed with the core NEXA team 2026-12-22) — this Vite project
// doesn't transpile TSX from node_modules, so it needs a compiled bundle,
// not source. Once that lands:
//   import { AdminApp } from "@nexa/admin";
//   ...
//   <AdminApp tenantId="topintech" supabase={supabase} />
// Until then, the standalone address keeps working:
// https://topintech-nexa-admin.vercel.app/?tenant=topintech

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
    return <div style={styles.page} />;
  }

  if (!session) {
    return <SignIn />;
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Signed in</h1>
        <p style={styles.subtitle}>{session.user.email}</p>
        <p>
          The assistant dashboard itself isn't wired in here yet &mdash; use the{" "}
          <a href="https://topintech-nexa-admin.vercel.app/?tenant=topintech">
            temporary admin address
          </a>{" "}
          for now. It will appear on this page once NEXA's admin component is
          ready to install.
        </p>
        <button
          style={styles.button}
          onClick={() => supabase.auth.signOut()}
        >
          Sign out
        </button>
      </div>
    </div>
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
