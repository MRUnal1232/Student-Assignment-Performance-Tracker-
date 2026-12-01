"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import AssignmentInfo from "@/components/AssignmentInfo";
import SubmissionTable from "@/components/SubmissionTable";
import { EmptyState, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";
import type { Assignment, Submission } from "@/types";

export default function TeacherAssignmentDetails() {
  const { id } = useParams<{ id: string }>();
  const [status, setStatus] = useState("");
  const { data, loading, error } = useFetch<{ assignment: Assignment }>(`/api/assignments/${id}`);
  const subs = useFetch<{ submissions: Submission[] }>(`/api/submissions?assignmentId=${id}&status=${status}`);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error || "Assignment not found"} />;

  return (
    <>
      <PageHeader
        title={data.assignment.title}
        action={
          <div className="flex gap-2">
            <Link href="/teacher/assignments" className="btn-secondary">Back</Link>
            <Link href={`/teacher/assignments/${id}/edit`} className="btn-primary">Edit</Link>
          </div>
        }
      />
      <AssignmentInfo assignment={data.assignment} />

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Student submissions</h2>
        <select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="late">Late</option>
          <option value="graded">Graded</option>
        </select>
      </div>
      {subs.loading && !subs.data && <Loading />}
      {subs.error && <ErrorBox message={subs.error} onRetry={subs.reload} />}
      {subs.data && subs.data.submissions.length === 0 && <EmptyState text="No submissions yet." />}
      {subs.data && subs.data.submissions.length > 0 && (
        <SubmissionTable submissions={subs.data.submissions} showAssignment={false} />
      )}
    </>
  );
}
