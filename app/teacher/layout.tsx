import AppShell from "@/components/AppShell";
import { requirePageRole } from "@/lib/auth";

// Every page under /teacher requires a logged-in teacher.
export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("teacher");
  return <AppShell user={user}>{children}</AppShell>;
}
