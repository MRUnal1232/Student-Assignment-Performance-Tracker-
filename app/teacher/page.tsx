"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { BarList, DonutChart, STATUS_COLORS } from "@/components/Charts";
import { BookIcon, CheckIcon, ClockIcon, InboxIcon, PenIcon, PlusIcon } from "@/components/Icons";
import { Badge, EmptyState, ErrorBox, PageHeader, SkeletonCards, SkeletonList } from "@/components/ui";
import { formatDate, timeLeft } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { Assignment, Submission } from "@/types";

type Stats = { assignments: number; active: number; submissions: number; toGrade: number };
type StatsData = { stats: Stats; statusCounts: { submitted: number; late: number; graded: number } };

export default function TeacherDashboard() {
  // The three requests run at the same time.
  const stats = useFetch<StatsData>("/api/stats");
  const pending = useFetch<{ submissions: Submission[] }>("/api/submissions");
  const assignments = useFetch<{ assignments: Assignment[] }>("/api/assignments");

  const toGrade = pending.data?.submissions.filter((s) => s.status !== "graded") ?? [];
  const upcoming = assignments.data?.assignments.filter((a) => new Date(a.dueDate) > new Date()).slice(0, 5) ?? [];
  const perAssignment = (assignments.data?.assignments ?? [])
    .slice(-6)
    .map((a) => ({ label: a.title, value: a.submissionCount ?? 0 }));

  return (
    <>
      <PageHeader
        title="Teacher dashboard"
        subtitle="Your assignments and the work waiting to be graded."
        action={<Link href="/teacher/assignments/new" className="btn-primary"><PlusIcon className="h-4 w-4" /> New assignment</Link>}
      />
      {stats.loading && !stats.data && <SkeletonCards />}
      {stats.error && <ErrorBox message={stats.error} onRetry={stats.reload} />}
      {stats.data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DashboardCard label="My assignments" value={stats.data.stats.assignments} icon={<BookIcon />} />
          <DashboardCard label="Still open" value={stats.data.stats.active} color="emerald" icon={<ClockIcon />} delay={50} />
          <DashboardCard label="Submissions" value={stats.data.stats.submissions} color="sky" icon={<InboxIcon />} delay={100} />
          <DashboardCard label="To grade" value={stats.data.stats.toGrade} color="rose" icon={<PenIcon />} delay={150} />
        </div>
      )}

      {stats.data && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card animate-fade-up">
            <h2 className="mb-4 font-semibold text-slate-800">Grading progress</h2>
            <DonutChart
              centerLabel="submissions"
              data={[
                { label: "Waiting for marks", value: stats.data.statusCounts.submitted, color: STATUS_COLORS.submitted },
                { label: "Late", value: stats.data.statusCounts.late, color: STATUS_COLORS.late },
                { label: "Graded", value: stats.data.statusCounts.graded, color: STATUS_COLORS.graded },
              ]}
            />
          </section>
          <section className="card animate-fade-up">
            <h2 className="mb-4 font-semibold text-slate-800">Submissions per assignment</h2>
            {assignments.loading && !assignments.data && <SkeletonList rows={2} />}
            {assignments.data && perAssignment.length === 0 && <EmptyState text="Create an assignment to see this chart." />}
            {perAssignment.length > 0 && <BarList data={perAssignment} />}
          </section>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><ClockIcon className="h-5 w-5 text-indigo-500" /> Upcoming deadlines</h2>
          {assignments.loading && !assignments.data && <SkeletonList />}
          {assignments.data && upcoming.length === 0 && <EmptyState text="No upcoming deadlines." />}
          <ul className="space-y-2">
            {upcoming.map((a) => (
              <li key={a._id}>
                <Link href={`/teacher/assignments/${a._id}`} className="card card-hover block p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{a.title}</p>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{a.className}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {a.subject} · due {timeLeft(a.dueDate)} · {a.submissionCount} submitted
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><PenIcon className="h-5 w-5 text-rose-500" /> Waiting to be graded</h2>
          {pending.loading && !pending.data && <SkeletonList />}
          {pending.data && toGrade.length === 0 && (
            <div className="card flex items-center gap-3 text-sm text-emerald-700">
              <CheckIcon className="h-6 w-6" /> All caught up. Nothing waiting to be graded.
            </div>
          )}
          <ul className="space-y-2">
            {toGrade.slice(0, 5).map((s) => (
              <li key={s._id}>
                <Link href={`/teacher/submissions/${s._id}`} className="card card-hover flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-sm font-semibold text-white">
                      {s.studentId?.name?.charAt(0).toUpperCase() ?? "?"}
                    </span>
                    <div>
                      <p className="font-medium">{s.studentId?.name ?? "Deleted student"}</p>
                      <p className="text-sm text-slate-500">{s.assignmentId?.title} · {formatDate(s.submittedAt)}</p>
                    </div>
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
