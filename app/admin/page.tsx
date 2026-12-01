"use client";

import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import { ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";

type Stats = { students: number; teachers: number; inactive: number; classes: number; assignments: number; submissions: number };

export default function AdminDashboard() {
  const { data, loading, error, reload } = useFetch<{ stats: Stats }>("/api/stats");

  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Overview of the whole school." />
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DashboardCard label="Students" value={data.stats.students} />
          <DashboardCard label="Teachers" value={data.stats.teachers} color="emerald" />
          <DashboardCard label="Classes" value={data.stats.classes} color="amber" />
          <DashboardCard label="Assignments" value={data.stats.assignments} />
          <DashboardCard label="Submissions" value={data.stats.submissions} color="emerald" />
          <DashboardCard label="Inactive accounts" value={data.stats.inactive} color="rose" />
        </div>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">Quick actions</h2>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/users/new?role=student" className="btn-primary">Add student</Link>
        <Link href="/admin/users/new?role=teacher" className="btn-primary">Add teacher</Link>
        <Link href="/admin/classes" className="btn-secondary">Manage classes</Link>
      </div>
    </>
  );
}
