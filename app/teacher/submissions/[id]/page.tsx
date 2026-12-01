"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Badge, ErrorBox, Field, Loading, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import { gradeSchema, type GradeInput } from "@/lib/validations";
import type { Submission } from "@/types";

/** Evaluation page: read the student's answer, give marks and feedback. */
export default function EvaluateSubmissionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { data, loading, error } = useFetch<{ submission: Submission }>(`/api/submissions/${id}`);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<GradeInput>({ resolver: zodResolver(gradeSchema) });

  // Fill the form once the submission has loaded.
  useEffect(() => {
    if (data) {
      reset({
        marksObtained: data.submission.marksObtained ?? (undefined as unknown as number),
        teacherFeedback: data.submission.teacherFeedback ?? "",
      });
    }
  }, [data, reset]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error || "Submission not found"} />;

  const { submission: s } = data;
  const total = s.assignmentId.totalMarks;

  async function onSubmit(values: GradeInput) {
    if (values.marksObtained > total) {
      setError("marksObtained", { message: `Marks cannot exceed ${total}` });
      return;
    }
    try {
      await api(`/api/submissions/${id}`, { method: "PUT", body: values });
      toast.success("Marks saved");
      router.push(`/teacher/assignments/${s.assignmentId._id}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader
        title={`Evaluate: ${s.studentId.name}`}
        subtitle={`${s.assignmentId.title} · Class ${s.assignmentId.className}`}
        action={<Link href={`/teacher/assignments/${s.assignmentId._id}`} className="btn-secondary">Back to assignment</Link>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <Badge status={s.status} />
            <span>Submitted {formatDate(s.submittedAt)}</span>
            <span>Deadline {formatDate(s.assignmentId.dueDate)}</span>
          </div>
          <h2 className="mb-2 font-semibold">Student&apos;s answer</h2>
          <p className="rounded-lg bg-slate-50 p-4 whitespace-pre-wrap text-slate-800">{s.answer}</p>
        </section>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 self-start" noValidate>
          <h2 className="font-semibold">Grade</h2>
          <Field label={`Marks (out of ${total})`} error={errors.marksObtained?.message}>
            <input type="number" min={0} max={total} step="0.5" className="input" {...register("marksObtained", { valueAsNumber: true })} />
          </Field>
          <Field label="Feedback for the student" error={errors.teacherFeedback?.message}>
            <textarea rows={5} className="input" {...register("teacherFeedback")} />
          </Field>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting && <Spinner />} {s.status === "graded" ? "Update marks" : "Save marks"}
          </button>
        </form>
      </div>
    </>
  );
}
