"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "@/components/AuthCard";
import { Field, Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { loginSchema, type LoginInput } from "@/lib/validations";
import type { SessionUser } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    try {
      const { user } = await api<{ user: SessionUser }>("/api/auth/login", { method: "POST", body: values });
      toast.success(`Welcome back, ${user.name}`);
      router.replace(`/${user.role}`);
      router.refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <AuthCard title="Log in" subtitle="Use your school email and password.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" className="input" placeholder="you@school.com" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input type="password" className="input" autoComplete="current-password" {...register("password")} />
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting && <Spinner />} Log in
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New student?{" "}
        <Link href="/register" className="font-medium text-indigo-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
