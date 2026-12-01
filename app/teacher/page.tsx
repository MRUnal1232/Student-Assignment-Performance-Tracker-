"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { Badge, EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { formatDate, timeLeft } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { Assignment, Submission } from "@/types";

type Stats = { assignments: number; active: number; submissions: number; toGrade: number };

export default function TeacherDashboard() {
  const stats = useFetch<{ stats: Stats }>("/api/stats");
  const pending = useFetch<{ submissions: Submission[] }>("/api/submissions");
  const assignments = useFetch<{ assignments: Assignment[] }>("/api/assignments");

  const toGrade = pending.data?.submissions.filter((s) => s.status !== "graded") ?? [];
  const upcoming = assignments.data?.assignments.filter((a) => new Date(a.dueDate) > new Date()).slice(0, 5) ?? [];

  return (
    <>
      <PageHeader
        title="Teacher dashboard"
        subtitle="Your assignments and the work waiting to be graded."
        action={<Link href="/teacher/assignments/new" className="btn-primary">New assignment</Link>}
      />
      {stats.loading && <Loading />}
      {stats.error && <ErrorBox message={stats.error} onRetry={stats.reload} />}
      {stats.data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DashboardCard label="My assignments" value={stats.data.stats.assignments} />
          <DashboardCard label="Still open" value={stats.data.stats.active} color="emerald" />
          <DashboardCard label="Submissions" value={stats.data.stats.submissions} color="amber" />
          <DashboardCard label="To grade" value={stats.data.stats.toGrade} color="rose" />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-semibold">Upcoming deadlines</h2>
          {assignments.loading && <Loading />}
          {assignments.data && upcoming.length === 0 && <EmptyState text="No upcoming deadlines." />}
          <ul className="space-y-2">
            {upcoming.map((a) => (
              <li key={a._id}>
                <Link href={`/teacher/assignments/${a._id}`} className="card block p-4 hover:border-indigo-300">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-slate-500">
                    {a.className} · {a.subject} · due {timeLeft(a.dueDate)} · {a.submissionCount} submitted
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-lg font-semibold">Waiting to be graded</h2>
          {pending.loading && <Loading />}
          {pending.data && toGrade.length === 0 && <EmptyState text="Nothing waiting to be graded." />}
          <ul className="space-y-2">
            {toGrade.slice(0, 5).map((s) => (
              <li key={s._id}>
                <Link href={`/teacher/submissions/${s._id}`} className="card flex items-center justify-between gap-3 p-4 hover:border-indigo-300">
                  <div>
                    <p className="font-medium">{s.studentId.name}</p>
                    <p className="text-sm text-slate-500">{s.assignmentId.title} · {formatDate(s.submittedAt)}</p>
                  </div>
                  <Badge status={s.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
