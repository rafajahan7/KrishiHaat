
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  ShoppingBasket,
  PackageCheck,
  Weight,
  Wallet,
  ArrowRight,
  Loader2,
  RefreshCw,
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
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    const controller = new AbortController();

    async function loadStats() {
      try {
        setLoading(true);
        setError("");

        if (!session?.user) {
          throw new Error("Please log in to view your dashboard.");
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(
          `${API_URL}/orders/my-stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load dashboard."
          );
        }

        setStats({
          ...initialStats,
          ...result.stats,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => controller.abort();
  }, [session?.user, isPending, refreshKey]);

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBasket,
      iconColor: "text-[var(--primary)]",
    },
    {
      label: "Active Orders",
      value: stats.activeOrders,
      icon: PackageCheck,
      iconColor: "text-[var(--accent)]",
    },
    {
      label: "Total Kg Purchased",
      value: `${stats.totalKgPurchased} kg`,
      icon: Weight,
      iconColor: "text-[var(--secondary)]",
    },
    {
      label: "Total Spent",
      value: `৳${Number(stats.totalSpent).toLocaleString("en-BD")}`,
      icon: Wallet,
      iconColor: "text-[var(--coral)]",
    },
  ];

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2
          className="animate-spin text-[var(--secondary)]"
          size={32}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page Heading */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          Buyer Workspace
        </p>

        <h2 className="mt-2 text-3xl font-bold text-[var(--primary)]">
          Welcome back, {session?.user?.name || "Buyer"}!
        </h2>

        <p className="mt-2 text-[var(--muted)]">
          Keep track of your harvest orders and purchases.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>

          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="inline-flex shrink-0 items-center gap-2 font-semibold transition hover:opacity-75"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition-colors duration-200"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[var(--muted)]">
                  {card.label}
                </p>

                <div className="rounded-xl bg-[var(--surface-blue)] p-3">
                  <Icon
                    size={22}
                    className={card.iconColor}
                  />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold text-[var(--primary)]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dashboard Navigation */}
      <div className="grid gap-5 md:grid-cols-2">
        <Link
          href="/dashboard/user/orders"
          className="group flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div>
            <div className="flex items-center gap-2 text-[var(--primary)]">
              <ShoppingBasket size={21} />
              <h3 className="font-bold">My Orders</h3>
            </div>

            <p className="mt-2 text-sm text-[var(--muted)]">
              View and track your harvest orders.
            </p>
          </div>

          <ArrowRight className="text-[var(--secondary)] transition group-hover:translate-x-1" />
        </Link>

        <Link
          href="/dashboard/user/payments"
          className="group flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div>
            <div className="flex items-center gap-2 text-[var(--primary)]">
              <Wallet size={21} />
              <h3 className="font-bold">Payment History</h3>
            </div>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Review your payment transactions.
            </p>
          </div>

          <ArrowRight className="text-[var(--secondary)] transition group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Browse Harvests */}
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
