"use client";

import { useParams } from "next/navigation";
import AssignmentForm from "@/components/AssignmentForm";
import { ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useFetch } from "@/lib/useFetch";
import type { Assignment } from "@/types";

export default function EditAssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<{ assignment: Assignment }>(`/api/assignments/${id}`);

  return (
    <>
      <PageHeader title="Edit assignment" />
      {loading && <Loading />}
      {error && <ErrorBox message={error} />}
      {data && <AssignmentForm assignment={data.assignment} />}
    </>
  );
}
