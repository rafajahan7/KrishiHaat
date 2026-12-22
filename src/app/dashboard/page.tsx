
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
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-8 shadow-sm sm:p-12">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#203B59] text-[#F2BD55]">
            <Icon size={32} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#3E7C8A]">
            Welcome to KrishiHaat
          </p>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Hello, {session.user.name}!
          </h1>

          <h2 className="mt-4 text-xl font-semibold text-[#263448]">
            {info.title}
          </h2>

          <p className="mt-2 text-[#718096]">
            {info.description}
          </p>

          {role === "operator" && !session.user.isVerified && (
            <div className="mt-7 rounded-xl border border-[#F2BD55] bg-[#FFF8E8] p-5">
              <p className="font-semibold text-[#8A641D]">
                Your account is waiting for admin verification.
                You can create batches after you are verified.
              </p>
            </div>
          )}

          <div className="mt-8">
            <Link
              href="/batches"
              className="inline-flex items-center justify-center rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#294D70]"
            >
              Browse Harvests
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
