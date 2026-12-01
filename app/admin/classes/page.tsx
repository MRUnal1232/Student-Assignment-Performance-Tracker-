"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EmptyState, ErrorBox, Field, Loading, PageHeader, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { useFetch } from "@/lib/useFetch";
import { classSchema, type ClassInput } from "@/lib/validations";
import type { ClassItem, User } from "@/types";

const EMPTY: ClassInput = { className: "", section: "", academicYear: "2026-27", classTeacherId: "" };

export default function ClassesPage() {
  const toast = useToast();
  const [editing, setEditing] = useState<ClassItem | null>(null);
  const { data, loading, error, reload } = useFetch<{ classes: ClassItem[] }>("/api/classes");
  const { data: teacherData } = useFetch<{ users: User[] }>("/api/users?role=teacher&status=active");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClassInput>({ resolver: zodResolver(classSchema), defaultValues: EMPTY });

  function startEdit(c: ClassItem) {
    setEditing(c);
    reset({ className: c.className, section: c.section, academicYear: c.academicYear, classTeacherId: c.classTeacherId?._id ?? "" });
  }

  function cancelEdit() {
    setEditing(null);
    reset(EMPTY);
  }

  async function onSubmit(values: ClassInput) {
    try {
      if (editing) {
        await api(`/api/classes/${editing._id}`, { method: "PUT", body: values });
        toast.success("Class updated");
      } else {
        await api("/api/classes", { method: "POST", body: values });
        toast.success("Class created");
      }
      cancelEdit();
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function remove(c: ClassItem) {
    if (!confirm(`Delete class ${c.label}?`)) return;
    try {
      await api(`/api/classes/${c._id}`, { method: "DELETE" });
      toast.success("Class deleted");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="Classes" subtitle="Create classes and assign class teachers." />

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 self-start" noValidate>
          <h2 className="font-semibold">{editing ? `Edit class ${editing.label}` : "Add a class"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Class" error={errors.className?.message}>
              <input className="input" placeholder="10" {...register("className")} />
            </Field>
            <Field label="Section" error={errors.section?.message}>
              <input className="input" placeholder="A" {...register("section")} />
            </Field>
          </div>
          <Field label="Academic year" error={errors.academicYear?.message}>
            <input className="input" placeholder="2026-27" {...register("academicYear")} />
          </Field>
          <Field label="Class teacher" error={errors.classTeacherId?.message}>
            <select className="input" {...register("classTeacherId")}>
              <option value="">None</option>
              {teacherData?.users.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </Field>
          <div className="flex gap-3">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting && <Spinner />} {editing ? "Save" : "Add class"}
            </button>
            {editing && <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>}
          </div>
        </form>

        <div className="lg:col-span-2">
          {loading && !data && <Loading />}
          {error && <ErrorBox message={error} onRetry={reload} />}
          {data && data.classes.length === 0 && <EmptyState text="No classes yet. Add the first one." />}
          {data && data.classes.length > 0 && (
            <div className="card overflow-x-auto p-0">
              <table className="table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Year</th>
                    <th>Class teacher</th>
                    <th>Students</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.classes.map((c) => (
                    <tr key={c._id}>
                      <td className="font-medium">{c.label}</td>
                      <td>{c.academicYear}</td>
                      <td>{c.classTeacherId?.name ?? <span className="text-slate-400">None</span>}</td>
                      <td>{c.studentCount}</td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <button onClick={() => startEdit(c)} className="btn-secondary px-3 py-1">Edit</button>
                          <button onClick={() => remove(c)} className="btn-danger px-3 py-1">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
