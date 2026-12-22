
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role;

  if (
    role !== "user" &&
    role !== "operator" &&
    role !== "admin"
  ) {
    redirect("/");
  }

  return (
    <DashboardShell role={role}>
      {children}
    </DashboardShell>
  );
}
