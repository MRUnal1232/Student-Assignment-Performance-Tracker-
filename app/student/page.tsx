"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { Badge, EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { formatDate, timeLeft } from "@/lib/format";
import { studentStatus } from "@/lib/studentStatus";
import { useFetch } from "@/lib/useFetch";
import type { Assignment } from "@/types";

type Stats = { assignments: number; pending: number; submitted: number; graded: number; average: number | null };

export default function StudentDashboard() {
  const stats = useFetch<{ stats: Stats }>("/api/stats");
  const list = useFetch<{ assignments: Assignment[] }>("/api/assignments");

  const todo = list.data?.assignments.filter((a) => studentStatus(a) === "pending") ?? [];

  return (
    <>
      <PageHeader title="Student dashboard" subtitle="Your assignments, deadlines and results." />
      {stats.loading && <Loading />}
      {stats.error && <ErrorBox message={stats.error} onRetry={stats.reload} />}
      {stats.data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DashboardCard label="Assignments" value={stats.data.stats.assignments} />
          <DashboardCard label="To do" value={stats.data.stats.pending} color="rose" />
          <DashboardCard label="Submitted" value={stats.data.stats.submitted} color="emerald" />
          <DashboardCard
            label="Average score"
            value={stats.data.stats.average != null ? `${stats.data.stats.average}%` : "—"}
            hint={`${stats.data.stats.graded} graded`}
            color="amber"
          />
        </div>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">To do</h2>
      {list.loading && <Loading />}
      {list.data && todo.length === 0 && <EmptyState text="You're all caught up. Nothing is due." />}
      <ul className="space-y-2">
        {todo.map((a) => (
          <li key={a._id}>
            <Link href={`/student/assignments/${a._id}`} className="card flex items-center justify-between gap-3 p-4 hover:border-indigo-300">
              <div>
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-slate-500">
                  {a.subject} · due {formatDate(a.dueDate)} ({timeLeft(a.dueDate)})
                </p>
              </div>
              <Badge status="pending" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
