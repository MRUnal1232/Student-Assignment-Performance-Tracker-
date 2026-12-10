"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { BarList, DonutChart, STATUS_COLORS } from "@/components/Charts";
import { AlertIcon, BookIcon, CapIcon, ClassIcon, InboxIcon, PlusIcon, TeacherIcon } from "@/components/Icons";
import { EmptyState, ErrorBox, PageHeader, SkeletonCards } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";

type Stats = { students: number; teachers: number; inactive: number; classes: number; assignments: number; submissions: number };
type Data = {
  stats: Stats;
  statusCounts: { submitted: number; late: number; graded: number };
  studentsPerClass: { label: string; value: number }[];
};

export default function AdminDashboard() {
  const { data, loading, error, reload } = useFetch<Data>("/api/stats");

  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Overview of the whole school." />
      {loading && !data && <SkeletonCards count={6} />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <DashboardCard label="Students" value={data.stats.students} icon={<CapIcon />} delay={0} />
            <DashboardCard label="Teachers" value={data.stats.teachers} color="emerald" icon={<TeacherIcon />} delay={50} />
            <DashboardCard label="Classes" value={data.stats.classes} color="amber" icon={<ClassIcon />} delay={100} />
            <DashboardCard label="Assignments" value={data.stats.assignments} color="violet" icon={<BookIcon />} delay={150} />
            <DashboardCard label="Submissions" value={data.stats.submissions} color="sky" icon={<InboxIcon />} delay={200} />
            <DashboardCard label="Inactive accounts" value={data.stats.inactive} color="rose" icon={<AlertIcon />} delay={250} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="card animate-fade-up">
              <h2 className="mb-4 font-semibold text-slate-800">Submissions by status</h2>
              <DonutChart
                centerLabel="submissions"
                data={[
                  { label: "Waiting for marks", value: data.statusCounts.submitted, color: STATUS_COLORS.submitted },
                  { label: "Late", value: data.statusCounts.late, color: STATUS_COLORS.late },
                  { label: "Graded", value: data.statusCounts.graded, color: STATUS_COLORS.graded },
                ]}
              />
            </section>
            <section className="card animate-fade-up">
              <h2 className="mb-4 font-semibold text-slate-800">Students per class</h2>
              {data.studentsPerClass.length === 0 ? (
                <EmptyState text="No students in classes yet." />
              ) : (
                <BarList data={data.studentsPerClass.map((c) => ({ ...c, label: `Class ${c.label}` }))} />
              )}
            </section>
          </div>
        </>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">Quick actions</h2>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/users/new?role=student" className="btn-primary"><PlusIcon className="h-4 w-4" /> Add student</Link>
        <Link href="/admin/users/new?role=teacher" className="btn-primary"><PlusIcon className="h-4 w-4" /> Add teacher</Link>
        <Link href="/admin/classes" className="btn-secondary"><ClassIcon className="h-4 w-4" /> Manage classes</Link>
      </div>
    </>
  );
}
