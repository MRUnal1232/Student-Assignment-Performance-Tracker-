"use client";

import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, Spinner } from "./ui";
import { useToast } from "./Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { useFetch } from "@/lib/useFetch";
import { userCreateSchema, userUpdateSchema, type UserCreateInput } from "@/lib/validations";
import type { ClassItem, User } from "@/types";

type Props = { user?: User; defaultRole?: UserCreateInput["role"] };

/** Add a new user, or edit an existing one when `user` is passed. */
export default function UserForm({ user, defaultRole = "student" }: Props) {
  const router = useRouter();
  const toast = useToast();
  const isEdit = !!user;
  const { data: classData } = useFetch<{ classes: ClassItem[] }>("/api/classes");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UserCreateInput>({
    resolver: zodResolver(isEdit ? userUpdateSchema : userCreateSchema) as Resolver<UserCreateInput>,
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      role: user?.role ?? defaultRole,
      className: user?.className ?? "",
      isActive: user?.isActive ?? true,
    },
  });
  const role = watch("role");

  async function onSubmit(values: UserCreateInput) {
    try {
      if (isEdit) {
        await api(`/api/users/${user._id}`, { method: "PUT", body: values });
        toast.success("User updated");
      } else {
        await api("/api/users", { method: "POST", body: values });
        toast.success(`${values.role === "student" ? "Student" : values.role === "teacher" ? "Teacher" : "Admin"} added`);
      }
      router.push(values.role === "teacher" ? "/admin/teachers" : values.role === "student" ? "/admin/students" : "/admin");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card grid max-w-2xl gap-4 sm:grid-cols-2" noValidate>
      <Field label="Full name" error={errors.name?.message}>
        <input className="input" {...register("name")} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <input type="email" className="input" {...register("email")} />
      </Field>
      <Field label={isEdit ? "New password (leave empty to keep)" : "Password"} error={errors.password?.message}>
        <input type="password" className="input" autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Role" error={errors.role?.message}>
        <select className="input" {...register("role")}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
      </Field>
      {role === "student" && (
        <Field label="Class" error={errors.className?.message}>
          <select className="input" {...register("className")}>
            <option value="">Select a class</option>
            {classData?.classes.map((c) => (
              <option key={c._id} value={c.label}>{c.label}</option>
            ))}
          </select>
        </Field>
      )}
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" className="h-4 w-4" {...register("isActive")} />
        Account is active
      </label>
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting && <Spinner />} {isEdit ? "Save changes" : "Add user"}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}
