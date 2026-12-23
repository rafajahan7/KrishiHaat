
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  ShoppingBasket,
  PackageCheck,
  Weight,
  Wallet,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

const initialStats: DashboardStats = {
  totalOrders: 0,
  activeOrders: 0,
  totalKgPurchased: 0,
  totalSpent: 0,
};

export default function UserDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(
          "https://krishihaat-server-8j7w.onrender.com/api/orders/my-stats",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load dashboard.");
        }

        setStats(result.stats);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (session?.user) {
      loadStats();
    }
  }, [session?.user]);

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBasket,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Active Orders",
      value: stats.activeOrders,
      icon: PackageCheck,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Kg Purchased",
      value: `${stats.totalKgPurchased} kg`,
      icon: Weight,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Total Spent",
      value: `৳${stats.totalSpent.toLocaleString("en-BD")}`,
      icon: Wallet,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#3E7C8A]" size={32} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-[#3E7C8A]">
          Buyer Workspace
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#203B59]">
          Welcome back, {session?.user?.name}!
        </h2>
        <p className="mt-2 text-slate-500">
          Keep track of your harvest orders and purchases.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.label}
                </p>
                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#203B59]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link
          href="/dashboard/user/orders"
          className="group flex items-center justify-between rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div>
            <div className="flex items-center gap-2 text-[#203B59]">
              <ShoppingBasket size={21} />
              <h3 className="font-bold">My Orders</h3>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              View and track your harvest orders.
            </p>
          </div>
          <ArrowRight className="text-[#3E7C8A] transition group-hover:translate-x-1" />
        </Link>

        <Link
          href="/dashboard/user/payments"
          className="group flex items-center justify-between rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div>
            <div className="flex items-center gap-2 text-[#203B59]">
              <Wallet size={21} />
              <h3 className="font-bold">Payment History</h3>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Review your payment transactions.
            </p>
          </div>
          <ArrowRight className="text-[#3E7C8A] transition group-hover:translate-x-1" />
        </Link>
      </div>

      <Link
        href="/batches"
        className="inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#294D70]"
      >
        <ShoppingBasket size={19} />
        Browse Harvests
      </Link>
    </div>
  );
}
