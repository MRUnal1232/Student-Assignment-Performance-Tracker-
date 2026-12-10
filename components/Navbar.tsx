"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/fetcher";
import type { SessionUser } from "@/types";
import { LogoutIcon } from "./Icons";

type Props = { user: SessionUser; onMenuClick: () => void };

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/70 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Open menu">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M3 5h14v2H3zM3 9h14v2H3zM3 13h14v2H3z" /></svg>
        </button>
        <p className="hidden text-sm text-slate-500 sm:block" suppressHydrationWarning>
          {greeting()}, <span className="font-semibold text-slate-800">{user.name.split(" ")[0]}</span> 👋
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-800">{user.name}</p>
          <p className="text-xs capitalize text-slate-500">
            {user.role}
            {user.className && ` · Class ${user.className}`}
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white shadow-md ring-2 ring-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <button onClick={logout} disabled={loggingOut} className="btn-secondary" title="Log out">
          {loggingOut ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" /> : <LogoutIcon className="h-4 w-4" />}
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
