"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { formatDate, isPastDue } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { Assignment, ClassItem } from "@/types";

export default function TeacherAssignmentsPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");

  const params = new URLSearchParams({ q, className, subject });
  const { data, loading, error, reload } = useFetch<{ assignments: Assignment[] }>(`/api/assignments?${params}`);
  const { data: classData } = useFetch<{ classes: ClassItem[] }>("/api/classes");
  const { data: all } = useFetch<{ assignments: Assignment[] }>("/api/assignments");
  const subjects = [...new Set(all?.assignments.map((a) => a.subject))].sort();

  async function remove(a: Assignment) {
    if (!confirm(`Delete "${a.title}"? All ${a.submissionCount} submission(s) will be deleted too.`)) return;
    try {
      await api(`/api/assignments/${a._id}`, { method: "DELETE" });
      toast.success("Assignment deleted");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader
        title="Assignments"
        subtitle="All the assignments you have created."
        action={<Link href="/teacher/assignments/new" className="btn-primary">New assignment</Link>}
      />

      <div className="card mb-4 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Search title or subject" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={className} onChange={(e) => setClassName(e.target.value)}>
          <option value="">All classes</option>
          {classData?.classes.map((c) => <option key={c._id} value={c.label}>{c.label}</option>)}
        </select>
        <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading && !data && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && data.assignments.length === 0 && (
        <EmptyState text="No assignments found." actionHref="/teacher/assignments/new" actionLabel="Create one" />
      )}

      {data && data.assignments.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Deadline</th>
                <th>Submissions</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.assignments.map((a) => (
                <tr key={a._id}>
                  <td>
                    <Link href={`/teacher/assignments/${a._id}`} className="font-medium text-indigo-600 hover:underline">
                      {a.title}
                    </Link>
                  </td>
                  <td>{a.className}</td>
                  <td>{a.subject}</td>
                  <td className={isPastDue(a.dueDate) ? "text-rose-600" : ""}>{formatDate(a.dueDate)}</td>
                  <td>{a.submissionCount}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/teacher/assignments/${a._id}/edit`} className="btn-secondary px-3 py-1">Edit</Link>
                      <button onClick={() => remove(a)} className="btn-danger px-3 py-1">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
