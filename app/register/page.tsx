"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "@/components/AuthCard";
import { Field, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { useFetch } from "@/lib/useFetch";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import type { ClassItem } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const { data, loading } = useFetch<{ classes: ClassItem[] }>("/api/classes");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), defaultValues: { className: "" } });

  async function onSubmit(values: RegisterInput) {
    try {
      const res = await api("/api/auth/register", { method: "POST", body: values });
      toast.success(res.message ?? "Registered");
      router.push("/login");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <AuthCard title="Student registration" subtitle="Create your account to see and submit assignments.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Full name" error={errors.name?.message}>
          <input className="input" autoComplete="name" {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" className="input" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input type="password" className="input" autoComplete="new-password" {...register("password")} />
        </Field>
        <Field label="Class" error={errors.className?.message}>
          <select className="input" disabled={loading} {...register("className")}>
            <option value="">{loading ? "Loading classes..." : "Select your class"}</option>
            {data?.classes.map((c) => (
              <option key={c._id} value={c.label}>
                {c.label} ({c.academicYear})
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting && <Spinner />} Register
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-indigo-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
