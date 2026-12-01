"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { Submission } from "@/types";

/** Previous assignment history: every submission with marks and feedback. */
export default function StudentHistoryPage() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch<{ submissions: Submission[] }>(`/api/submissions?status=${status}`);

  return (
    <>
      <PageHeader title="My results" subtitle="Your submissions, marks and teacher feedback." />
      <div className="mb-4 flex justify-end">
        <select className="input w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All submissions</option>
          <option value="graded">Graded</option>
          <option value="submitted">Waiting for marks</option>
          <option value="late">Late</option>
        </select>
      </div>
      {loading && !data && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && data.submissions.length === 0 && <EmptyState text="No submissions yet." />}
      {data && data.submissions.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Assignment</th>
                <th>Subject</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Marks</th>
                <th>Feedback</th>
              </tr>
            </thead>
            <tbody>
              {data.submissions.map((s) => (
                <tr key={s._id}>
                  <td>
                    <Link href={`/student/assignments/${s.assignmentId._id}`} className="font-medium text-indigo-600 hover:underline">
                      {s.assignmentId.title}
                    </Link>
                  </td>
                  <td>{s.assignmentId.subject}</td>
                  <td className="text-slate-600">{formatDate(s.submittedAt)}</td>
                  <td><Badge status={s.status} /></td>
                  <td className="font-medium">{s.marksObtained != null ? `${s.marksObtained} / ${s.assignmentId.totalMarks}` : "—"}</td>
                  <td className="max-w-xs text-slate-600">{s.teacherFeedback || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
