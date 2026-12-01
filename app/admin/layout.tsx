import AppShell from "@/components/AppShell";
import { requirePageRole } from "@/lib/auth";

// Every page under /admin requires a logged-in admin.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole("admin");
  return <AppShell user={user}>{children}</AppShell>;
}
