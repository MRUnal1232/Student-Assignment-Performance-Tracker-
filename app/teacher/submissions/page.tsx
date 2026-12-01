"use client";

import { useState } from "react";
import SubmissionTable from "@/components/SubmissionTable";
import { EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";
import type { Submission } from "@/types";

export default function TeacherSubmissionsPage() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const { data, loading, error, reload } = useFetch<{ submissions: Submission[] }>(`/api/submissions?status=${status}`);

  // Search by student name or assignment title (done in the browser).
  const term = q.trim().toLowerCase();
  const shown = data?.submissions.filter(
    (s) => !term || s.studentId?.name.toLowerCase().includes(term) || s.assignmentId?.title.toLowerCase().includes(term)
  );

  return (
    <>
      <PageHeader title="Submissions" subtitle="Everything students have submitted for your assignments." />
      <div className="card mb-4 grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Search student or assignment" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="late">Late</option>
          <option value="graded">Graded</option>
        </select>
      </div>
      {loading && !data && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {shown && shown.length === 0 && <EmptyState text="No submissions found." />}
      {shown && shown.length > 0 && <SubmissionTable submissions={shown} />}
    </>
  );
}
