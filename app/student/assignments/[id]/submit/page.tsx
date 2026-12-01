"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorBox, Field, Loading, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { formatDate, isPastDue, timeLeft } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import { answerSchema } from "@/lib/validations";
import type { Assignment, Submission } from "@/types";

type AnswerInput = { answer: string };

/** Submission page: write (or rewrite) the answer for an assignment. */
export default function SubmitAssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { data, loading, error } = useFetch<{ assignment: Assignment; mySubmission: Submission | null }>(
    `/api/assignments/${id}`
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AnswerInput>({ resolver: zodResolver(answerSchema), defaultValues: { answer: "" } });

  useEffect(() => {
    if (data?.mySubmission) reset({ answer: data.mySubmission.answer });
  }, [data, reset]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error || "Assignment not found"} />;

  const { assignment: a, mySubmission: s } = data;
  if (s && (s.status === "graded" || !a.allowResubmission)) {
    return <ErrorBox message="This assignment has already been submitted and cannot be changed." />;
  }

  async function onSubmit({ answer }: AnswerInput) {
    try {
      const res = await api("/api/submissions", { method: "POST", body: { assignmentId: id, answer } });
      toast.success(res.message ?? "Submitted");
      router.push(`/student/assignments/${id}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title={`Submit: ${a.title}`} subtitle={`${a.subject} · ${a.totalMarks} marks`} />
      <div
        className={`mb-4 rounded-lg border p-3 text-sm ${
          isPastDue(a.dueDate) ? "border-amber-200 bg-amber-50 text-amber-800" : "border-slate-200 bg-white text-slate-600"
        }`}
      >
        Deadline: {formatDate(a.dueDate)} ({timeLeft(a.dueDate)}).
        {isPastDue(a.dueDate) && " Your submission will be marked late."}
        {!a.allowResubmission && " You can only submit once, so check your answer first."}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4" noValidate>
        <Field label="Your answer" error={errors.answer?.message}>
          <textarea rows={12} className="input" placeholder="Write your answer here..." {...register("answer")} />
        </Field>
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Spinner />} {s ? "Resubmit" : "Submit"}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </>
  );
}
