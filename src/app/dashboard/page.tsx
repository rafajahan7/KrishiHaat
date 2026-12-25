
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import {
  Sprout,
  ShoppingBasket,
  ShieldCheck,
} from "lucide-react";

// This dashboard requires request-time authentication.
export const instant = false;

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role;

  const dashboardInfo = {
    user: {
      title: "Buyer Dashboard",
      description:
        "Discover fresh harvests and manage your pre-orders.",
      icon: ShoppingBasket,
    },
    operator: {
      title: "Operator Dashboard",
      description:
        "Manage your farm, harvest batches, and incoming orders.",
      icon: Sprout,
    },
    admin: {
      title: "Admin Dashboard",
      description:
        "Manage users, crops, operators, and platform activity.",
      icon: ShieldCheck,
    },
  };

  const info =
    dashboardInfo[role as keyof typeof dashboardInfo] ??
    dashboardInfo.user;

  const Icon = info.icon;

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm sm:p-12">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)] text-[#F2BD55]">
            <Icon size={32} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--secondary)]">
            Welcome to KrishiHaat
          </p>

          <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
            Hello, {session.user.name}!
          </h1>

          <h2 className="mt-4 text-xl font-semibold text-[var(--foreground)]">
            {info.title}
          </h2>

          <p className="mt-2 text-[var(--muted)]">
            {info.description}
          </p>

          {role === "operator" && !session.user.isVerified && (
            <div className="mt-7 rounded-xl border border-[#F2BD55] bg-[#FFF8E8] p-5 dark:bg-[#44391F]">
              <p className="font-semibold text-[#8A641D] dark:text-[#F8D98C]">
                Your account is waiting for admin verification.
                You can create batches after you are verified.
              </p>
            </div>
          )}

          <div className="mt-8">
            <Link
              href="/batches"
              className="inline-flex items-center justify-center rounded-xl bg-[#F2BD55] px-6 py-3 font-semibold text-[#203B59] transition hover:bg-[#E8AD3D]"
            >
              Browse Harvests
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
