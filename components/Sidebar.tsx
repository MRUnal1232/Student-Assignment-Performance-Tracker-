"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/types";
import { BookIcon, ChartIcon, ClassIcon, HomeIcon, InboxIcon, LogoIcon, PlusIcon, CapIcon, TeacherIcon } from "./Icons";

type NavLink = { href: string; label: string; icon: React.ReactNode };

const LINKS: Record<Role, NavLink[]> = {
  admin: [
    { href: "/admin", label: "Dashboard", icon: <HomeIcon /> },
    { href: "/admin/students", label: "Students", icon: <CapIcon /> },
    { href: "/admin/teachers", label: "Teachers", icon: <TeacherIcon /> },
    { href: "/admin/classes", label: "Classes", icon: <ClassIcon /> },
    { href: "/admin/users/new", label: "Add User", icon: <PlusIcon /> },
  ],
  teacher: [
    { href: "/teacher", label: "Dashboard", icon: <HomeIcon /> },
    { href: "/teacher/assignments", label: "Assignments", icon: <BookIcon /> },
    { href: "/teacher/assignments/new", label: "Add Assignment", icon: <PlusIcon /> },
    { href: "/teacher/submissions", label: "Submissions", icon: <InboxIcon /> },
  ],
  student: [
    { href: "/student", label: "Dashboard", icon: <HomeIcon /> },
    { href: "/student/assignments", label: "Assignments", icon: <BookIcon /> },
    { href: "/student/history", label: "My Results", icon: <ChartIcon /> },
  ],
};

type Props = { role: Role; open: boolean; onClose: () => void };

export default function Sidebar({ role, open, onClose }: Props) {
  const pathname = usePathname();

  // The most specific link that matches the current page is highlighted.
  const active = LINKS[role]
    .filter((l) => pathname === l.href || pathname.startsWith(l.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm md:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 transform flex-col bg-gradient-to-b from-indigo-950 via-indigo-900 to-violet-900 text-indigo-100 transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-3 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
            <LogoIcon />
          </span>
          <div className="leading-tight">
            <p className="font-bold text-white">Assignment</p>
            <p className="text-xs text-indigo-300">Performance Tracker</p>
          </div>
        </div>
        <p className="mt-4 px-6 text-[11px] font-semibold tracking-widest text-indigo-300/70 uppercase">{role} menu</p>
        <nav className="flex flex-col gap-1 p-3">
          {LINKS[role].map((link) => {
            const isActive = active === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-indigo-700 shadow-lg shadow-indigo-950/30"
                    : "text-indigo-100/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className={`transition group-hover:scale-110 ${isActive ? "text-indigo-600" : ""}`}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto m-3 rounded-2xl bg-white/10 p-4 text-xs text-indigo-200 ring-1 ring-white/10">
          <p className="font-semibold text-white">Tip 💡</p>
          <p className="mt-1">Keep an eye on deadlines on your dashboard.</p>
        </div>
      </aside>
    </>
  );
}
