"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/fetcher";
import type { SessionUser } from "@/types";

type Props = { user: SessionUser; onMenuClick: () => void };

export default function Navbar({ user, onMenuClick }: Props) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await api("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Open menu">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M3 5h14v2H3zM3 9h14v2H3zM3 13h14v2H3z" /></svg>
        </button>
        <span className="font-semibold text-slate-800 md:hidden">Assignment Tracker</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-800">{user.name}</p>
          <p className="text-xs capitalize text-slate-500">
            {user.role}
            {user.className && ` · Class ${user.className}`}
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <button onClick={logout} disabled={loggingOut} className="btn-secondary">
          {loggingOut ? "..." : "Logout"}
        </button>
      </div>
    </header>
  );
}
