"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { formatDate, timeLeft } from "@/lib/format";
import { studentStatus } from "@/lib/studentStatus";
import { useFetch } from "@/lib/useFetch";
import type { Assignment } from "@/types";

export default function StudentAssignmentsPage() {
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState("");

  const { data, loading, error, reload } = useFetch<{ assignments: Assignment[] }>(
    `/api/assignments?${new URLSearchParams({ q, subject })}`
  );
  const { data: all } = useFetch<{ assignments: Assignment[] }>("/api/assignments");
  const subjects = [...new Set(all?.assignments.map((a) => a.subject))].sort();

  const shown = data?.assignments.filter((a) => !status || studentStatus(a) === status);

  return (
    <>
      <PageHeader title="Assignments" subtitle="All assignments for your class." />
      <div className="card mb-4 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Search assignments" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option>
          <option value="pending">To do</option>
          <option value="submitted">Submitted</option>
          <option value="late">Late</option>
          <option value="graded">Graded</option>
          <option value="missed">Missed</option>
        </select>
      </div>

      {loading && !data && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {shown && shown.length === 0 && <EmptyState text="No assignments found." />}

      <div className="grid gap-4 md:grid-cols-2">
        {shown?.map((a) => {
          const s = studentStatus(a);
          return (
            <Link key={a._id} href={`/student/assignments/${a._id}`} className="card block hover:border-indigo-300">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-indigo-600">{a.subject}</p>
                  <h3 className="mt-1 font-semibold">{a.title}</h3>
                </div>
                <Badge status={s} />
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{a.description}</p>
              <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                <span>Due {formatDate(a.dueDate)} ({timeLeft(a.dueDate)})</span>
                <span>
                  {a.mySubmission?.marksObtained != null ? `${a.mySubmission.marksObtained} / ` : ""}
                  {a.totalMarks} marks
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
