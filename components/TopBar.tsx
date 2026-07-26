"use client";

import { useAuth } from "@/lib/auth-context";

export function TopBar() {
  const { logout } = useAuth();

  return (
    <div>
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div
            className="h-2 w-2 rounded-full"
            style={{ background: "var(--accent-cyan)", boxShadow: "0 0 6px var(--accent-cyan)" }}
          />
          <span className="text-sm text-[var(--text-secondary)] font-mono-data">
            scanning &middot; live
          </span>
        </div>
        <button
          onClick={logout}
          className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          Sign out
        </button>
      </div>
      <div className="radar-line h-px" style={{ background: "var(--border-hairline)" }} />
    </div>
  );
}
