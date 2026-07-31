import { redirect } from "next/navigation";
import { getSession, getRedirectForRole } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect(getRedirectForRole(session.role));
  }
  redirect("/login");
}
