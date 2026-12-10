"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { BarList, ProgressRing } from "@/components/Charts";
import { BookIcon, CheckIcon, ClockIcon, StarIcon } from "@/components/Icons";
import { Badge, EmptyState, ErrorBox, PageHeader, SkeletonCards, SkeletonList } from "@/components/ui";
import { formatDate, timeLeft } from "@/lib/format";
import { studentStatus } from "@/lib/studentStatus";
import { useFetch } from "@/lib/useFetch";
import type { Assignment } from "@/types";

type Stats = { assignments: number; pending: number; submitted: number; graded: number; average: number | null };
type StatsData = { stats: Stats; scores: { label: string; value: number }[] };

/** Due within 2 days → shown in red so it stands out. */
const isUrgent = (date: string) => new Date(date).getTime() - Date.now() < 2 * 86400000;

export default function StudentDashboard() {
  const stats = useFetch<StatsData>("/api/stats");
  const list = useFetch<{ assignments: Assignment[] }>("/api/assignments");

  const todo = list.data?.assignments.filter((a) => studentStatus(a) === "pending") ?? [];
  const s = stats.data?.stats;

  return (
    <>
      <PageHeader title="Student dashboard" subtitle="Your assignments, deadlines and results." />
      {stats.loading && !stats.data && <SkeletonCards />}
      {stats.error && <ErrorBox message={stats.error} onRetry={stats.reload} />}
      {s && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DashboardCard label="Assignments" value={s.assignments} icon={<BookIcon />} />
          <DashboardCard label="To do" value={s.pending} color="rose" icon={<ClockIcon />} delay={50} />
          <DashboardCard label="Submitted" value={s.submitted} color="emerald" icon={<CheckIcon />} delay={100} />
          <DashboardCard
            label="Average score"
            value={s.average != null ? `${s.average}%` : "—"}
            hint={`${s.graded} graded`}
            color="amber"
            icon={<StarIcon />}
            delay={150}
          />
        </div>
      )}

      {stats.data && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="card animate-fade-up">
            <h2 className="mb-4 font-semibold text-slate-800">Overall performance</h2>
            <ProgressRing value={s!.average} label="average" />
            <p className="mt-3 text-center text-sm text-slate-500">
              {s!.average == null
                ? "Your average appears once work is graded."
                : s!.average >= 75
                  ? "Excellent work, keep it up! 🎉"
                  : s!.average >= 50
                    ? "Good going, aim a little higher! 💪"
                    : "Keep practising, you can do it! 📚"}
            </p>
          </section>
          <section className="card animate-fade-up lg:col-span-2">
            <h2 className="mb-4 font-semibold text-slate-800">Score per graded assignment</h2>
            {stats.data.scores.length === 0 ? (
              <EmptyState text="No graded work yet." />
            ) : (
              <BarList data={stats.data.scores.slice(-6)} max={100} suffix="%" />
            )}
          </section>
        </div>
      )}

      <h2 className="mt-8 mb-3 flex items-center gap-2 text-lg font-semibold"><ClockIcon className="h-5 w-5 text-indigo-500" /> To do</h2>
      {list.loading && !list.data && <SkeletonList />}
      {list.data && todo.length === 0 && <EmptyState text="You're all caught up. Nothing is due." />}
      <ul className="space-y-2">
        {todo.map((a) => (
          <li key={a._id}>
            <Link href={`/student/assignments/${a._id}`} className="card card-hover flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <span className={`h-10 w-1.5 rounded-full ${isUrgent(a.dueDate) ? "bg-rose-500" : "bg-indigo-400"}`} />
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-slate-500">
                    {a.subject} · due {formatDate(a.dueDate)}{" "}
                    <span className={isUrgent(a.dueDate) ? "font-medium text-rose-600" : ""}>({timeLeft(a.dueDate)})</span>
                  </p>
                </div>
              </div>
              <Badge status="pending" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
