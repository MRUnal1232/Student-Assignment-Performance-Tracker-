"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import AssignmentInfo from "@/components/AssignmentInfo";
import { Badge, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { formatDate, isPastDue } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { Assignment, Submission } from "@/types";

export default function StudentAssignmentDetails() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<{ assignment: Assignment; mySubmission: Submission | null }>(
    `/api/assignments/${id}`
  );

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error || "Assignment not found"} />;

  const { assignment: a, mySubmission: s } = data;
  const canSubmit = !s || (s.status !== "graded" && a.allowResubmission);

  return (
    <>
      <PageHeader title={a.title} action={<Link href="/student/assignments" className="btn-secondary">Back</Link>} />
      <AssignmentInfo assignment={a} />

      <section className="card mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Your submission</h2>
          <Badge status={s ? s.status : isPastDue(a.dueDate) ? "missed" : "pending"} />
        </div>

        {!s && (
          <p className="mt-3 text-sm text-slate-600">
            {isPastDue(a.dueDate)
              ? "The deadline has passed. You can still submit, but it will be marked late."
              : "You haven't submitted this assignment yet."}
          </p>
        )}

        {s && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-500">Submitted {formatDate(s.submittedAt)}</p>
            <p className="rounded-lg bg-slate-50 p-4 whitespace-pre-wrap">{s.answer}</p>
            {s.status === "graded" && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">Marks obtained</p>
                <p className="text-2xl font-bold text-emerald-800">
                  {s.marksObtained} / {a.totalMarks}
                </p>
                <p className="mt-3 text-sm text-emerald-700">Teacher feedback</p>
                <p className="whitespace-pre-wrap text-emerald-900">{s.teacherFeedback || "No feedback given."}</p>
              </div>
            )}
          </div>
        )}

        {canSubmit && (
          <Link href={`/student/assignments/${a._id}/submit`} className="btn-primary mt-5">
            {s ? "Edit and resubmit" : "Submit assignment"}
          </Link>
        )}
      </section>
    </>
  );
}
