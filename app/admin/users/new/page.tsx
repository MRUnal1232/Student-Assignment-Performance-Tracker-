"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import UserForm from "@/components/UserForm";
import { Loading, PageHeader } from "@/components/ui";

function NewUser() {
  const param = useSearchParams().get("role");
  const role = param === "teacher" || param === "admin" ? param : "student";
  return (
    <>
      <PageHeader title={`Add ${role}`} subtitle="Create a new account. Share the password with the user." />
      <UserForm key={role} defaultRole={role} />
    </>
  );
}

export default function NewUserPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewUser />
    </Suspense>
  );
}
