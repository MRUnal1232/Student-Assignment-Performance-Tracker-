import AppShell from "@/components/AppShell";
import { requirePageRole } from "@/lib/auth";

// Every page under /student requires a logged-in student.
export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("student");
  return <AppShell user={user}>{children}</AppShell>;
}
