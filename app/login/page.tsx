"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = await api.login(username, password);
      login(token);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't reach the API");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-deep)" }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div
            className="h-10 w-10 rounded-lg flex items-center justify-center mb-4"
            style={{ background: "var(--accent-cyan-dim)" }}
          >
            <span style={{ color: "var(--accent-cyan)" }} className="text-sm font-mono-data">SL</span>
          </div>
          <h1 className="text-base font-medium">Secure Log SIEM</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Sign in to view events and alerts</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl p-6 flex flex-col gap-4"
          style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-secondary)]">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-9 px-3 rounded-md text-sm outline-none"
              style={{ background: "var(--bg-panel-raised)", border: "0.5px solid var(--border-strong)", color: "var(--text-primary)" }}
              autoFocus
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-secondary)]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 px-3 rounded-md text-sm outline-none"
              style={{ background: "var(--bg-panel-raised)", border: "0.5px solid var(--border-strong)", color: "var(--text-primary)" }}
              required
            />
          </div>

          {error && (
            <p className="text-xs" style={{ color: "var(--sev-critical)" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-9 rounded-md text-sm font-medium mt-1 transition-opacity disabled:opacity-60"
            style={{ background: "var(--accent-cyan)", color: "#08211c" }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-xs text-[var(--text-muted)] text-center mt-4 font-mono-data">
          {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}
        </p>
      </div>
    </div>
  );
}
