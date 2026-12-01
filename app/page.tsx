import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

// Home: send users to their dashboard, or to the login page.
export default async function Home() {
  const session = await getSession();
  redirect(session ? `/${session.role}` : "/login");
}
