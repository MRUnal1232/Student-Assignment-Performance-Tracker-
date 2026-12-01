import { handler, json } from "@/lib/api";
import { clearAuthCookie } from "@/lib/auth";

export const POST = handler(async () => {
  await clearAuthCookie();
  return json({ message: "Logged out" });
});
