import AssignmentForm from "@/components/AssignmentForm";
import { PageHeader } from "@/components/ui";

export default function NewAssignmentPage() {
  return (
    <>
      <PageHeader title="New assignment" subtitle="Choose the class, subject, deadline and total marks." />
      <AssignmentForm />
    </>
  );
}
