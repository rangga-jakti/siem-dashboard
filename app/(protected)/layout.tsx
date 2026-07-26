"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !token) {
      router.push("/login");
    }
  }, [isLoading, token, router]);

  if (isLoading || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-deep)" }}>
        <span className="text-sm text-[var(--text-muted)] font-mono-data">loading…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg-deep)" }}>
      <Sidebar />
      <div className="flex-1 min-w-0">
        <TopBar />
        <main className="px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
