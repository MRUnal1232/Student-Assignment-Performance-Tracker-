"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/types";

const LINKS: Record<Role, { href: string; label: string }[]> = {
  admin: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/students", label: "Students" },
    { href: "/admin/teachers", label: "Teachers" },
    { href: "/admin/classes", label: "Classes" },
    { href: "/admin/users/new", label: "Add User" },
  ],
  teacher: [
    { href: "/teacher", label: "Dashboard" },
    { href: "/teacher/assignments", label: "Assignments" },
    { href: "/teacher/assignments/new", label: "Add Assignment" },
    { href: "/teacher/submissions", label: "Submissions" },
  ],
  student: [
    { href: "/student", label: "Dashboard" },
    { href: "/student/assignments", label: "Assignments" },
    { href: "/student/history", label: "My Results" },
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
      {open && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 transform border-r border-slate-200 bg-white transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <span className="font-bold text-indigo-600">Assignment Tracker</span>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {LINKS[role].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                active === link.href ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
