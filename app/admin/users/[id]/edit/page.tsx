"use client";

import { useParams } from "next/navigation";
import UserForm from "@/components/UserForm";
import { ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";
import type { User } from "@/types";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<{ user: User }>(`/api/users/${id}`);

  return (
    <>
      <PageHeader title="Edit user" subtitle="Update details, role, class or account status." />
      {loading && <Loading />}
      {error && <ErrorBox message={error} />}
      {data && <UserForm user={data.user} />}
    </>
  );
}
