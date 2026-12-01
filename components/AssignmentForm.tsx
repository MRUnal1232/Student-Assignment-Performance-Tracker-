"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, Spinner } from "./ui";
import { useToast } from "./Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { toDateTimeInput } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import { assignmentSchema, type AssignmentInput } from "@/lib/validations";
import type { Assignment, ClassItem } from "@/types";

export const SUBJECTS = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Hindi", "History", "Geography", "Computer Science"];

/** Create a new assignment, or edit one when `assignment` is passed. */
export default function AssignmentForm({ assignment }: { assignment?: Assignment }) {
  const router = useRouter();
  const toast = useToast();
  const isEdit = !!assignment;
  const { data: classData } = useFetch<{ classes: ClassItem[] }>("/api/classes");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssignmentInput>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: assignment?.title ?? "",
      description: assignment?.description ?? "",
      subject: assignment?.subject ?? "",
      className: assignment?.className ?? "",
      dueDate: assignment ? toDateTimeInput(assignment.dueDate) : "",
      totalMarks: assignment?.totalMarks ?? 10,
      allowResubmission: assignment?.allowResubmission ?? true,
    },
  });

  async function onSubmit(values: AssignmentInput) {
    // Send the due date as a full ISO date so the server stores the right moment.
    const body = { ...values, dueDate: new Date(values.dueDate).toISOString() };
    try {
      if (isEdit) {
        await api(`/api/assignments/${assignment._id}`, { method: "PUT", body });
        toast.success("Assignment updated");
        router.push(`/teacher/assignments/${assignment._id}`);
      } else {
        await api("/api/assignments", { method: "POST", body });
        toast.success("Assignment created");
        router.push("/teacher/assignments");
      }
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card grid max-w-3xl gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <Field label="Title" error={errors.title?.message}>
          <input className="input" placeholder="e.g. Chapter 4 worksheet" {...register("title")} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Description / instructions" error={errors.description?.message}>
          <textarea rows={5} className="input" {...register("description")} />
        </Field>
      </div>
      <Field label="Class" error={errors.className?.message}>
        <select className="input" {...register("className")}>
          <option value="">Select a class</option>
          {classData?.classes.map((c) => (
            <option key={c._id} value={c.label}>{c.label}</option>
          ))}
        </select>
      </Field>
      <Field label="Subject" error={errors.subject?.message}>
        <input className="input" list="subjects" placeholder="Pick or type a subject" {...register("subject")} />
        <datalist id="subjects">
          {SUBJECTS.map((s) => <option key={s} value={s} />)}
        </datalist>
      </Field>
      <Field label="Submission deadline" error={errors.dueDate?.message}>
        <input type="datetime-local" className="input" {...register("dueDate")} />
      </Field>
      <Field label="Total marks" error={errors.totalMarks?.message}>
        <input type="number" min={1} className="input" {...register("totalMarks", { valueAsNumber: true })} />
      </Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" className="h-4 w-4" {...register("allowResubmission")} />
        Allow students to resubmit until the work is graded
      </label>
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting && <Spinner />} {isEdit ? "Save changes" : "Create assignment"}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}
