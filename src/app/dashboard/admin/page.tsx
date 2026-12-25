
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Sprout,
  ShoppingBasket,
  Wallet,
  ShieldCheck,
  Clock,
  Truck,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";

interface MonthlyRevenue {
  year: number;
  month: number;
  revenue: number;
  payments: number;
}

interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  pendingOperators: number;
  verifiedOperators: number;
  totalBatches: number;
  openBatches: number;
  dispatchedBatches: number;
  deliveredBatches: number;
  cancelledBatches: number;
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  successfulPayments: number;
  monthlyRevenue: MonthlyRevenue[];
}

const initialStats: AdminStats = {
  totalUsers: 0,
  totalBuyers: 0,
  totalOperators: 0,
  pendingOperators: 0,
  verifiedOperators: 0,
  totalBatches: 0,
  openBatches: 0,
  dispatchedBatches: 0,
  deliveredBatches: 0,
  cancelledBatches: 0,
  totalOrders: 0,
  paidOrders: 0,
  pendingOrders: 0,
  totalRevenue: 0,
  successfulPayments: 0,
  monthlyRevenue: [],
};

export default function AdminDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      const message = "Please log in to access the admin dashboard.";
      setLoading(false);
      setError(message);
      toast.error(message);
      return;
    }

    let cancelled = false;

    async function fetchStats() {
      try {
        setLoading(true);
        setError("");

        const tokenResponse = await authClient.token();

        if (cancelled) return;

        if (tokenResponse.error || !tokenResponse.data?.token) {
          throw new Error(
            "Unable to retrieve your authentication token."
          );
        }

        const response = await fetch(`${API_URL}/admin/stats`, {
          headers: {
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (cancelled) return;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load admin dashboard statistics."
          );
        }

        setStats({
          ...initialStats,
          ...result.stats,
          monthlyRevenue: Array.isArray(result.stats?.monthlyRevenue)
            ? result.stats.monthlyRevenue
            : [],
        });
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Something went wrong while loading statistics.";

          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user?.id, refreshKey]);

  const formatCurrency = (amount: number) =>
    `৳${Number(amount || 0).toLocaleString("en-BD")}`;

  const formatMonth = (year: number, month: number) =>
    new Date(year, month - 1).toLocaleDateString("en-BD", {
      month: "short",
      year: "numeric",
    });

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: `${stats.totalBuyers} buyers`,
      icon: Users,
    },
    {
      title: "Total Operators",
      value: stats.totalOperators,
      description: `${stats.verifiedOperators} verified`,
      icon: ShieldCheck,
    },
    {
      title: "Total Batches",
      value: stats.totalBatches,
      description: `${stats.openBatches} currently open`,
      icon: Sprout,
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      description: `${stats.successfulPayments} successful payments`,
      icon: Wallet,
    },
  ];

  const chartData = [...stats.monthlyRevenue].sort(
    (a, b) => a.year - b.year || a.month - b.month
  );

  const maximumRevenue = Math.max(
    ...chartData.map((item) => Number(item.revenue) || 0),
    0
  );

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-[var(--secondary)]" />
          <p className="text-sm text-[var(--muted)]">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 shrink-0 text-red-500" />

            <div>
              <h2 className="font-semibold text-red-700 dark:text-red-300">
                Unable to load dashboard
              </h2>

              <p className="mt-1 text-sm text-red-600 dark:text-red-200">
                {error}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--secondary)] px-5 py-2.5 text-sm font-semibold text-[#111C29] transition hover:opacity-90"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--secondary)]">
          Administration
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Monitor your marketplace, manage users, and track platform activity.
        </p>
      </div>

      {/* Pending Operator Notice */}
      {stats.pendingOperators > 0 && (
        <div className="flex items-start gap-4 rounded-2xl border border-[#F2BD55]/50 bg-[#F2BD55]/10 p-5">
          <Clock className="mt-1 h-6 w-6 shrink-0 text-[#C18A20] dark:text-[#F2BD55]" />

          <div>
            <h2 className="font-semibold text-[var(--foreground)]">
              Operator verification required
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              You have {stats.pendingOperators} operator
              {stats.pendingOperators !== 1 ? "s" : ""} waiting for verification.
            </p>

            <a
              href="/dashboard/admin/users"
              className="mt-3 inline-block text-sm font-semibold text-[var(--secondary)] underline underline-offset-4"
            >
              Review operators
            </a>
          </div>
        </div>
      )}

      {/* Main Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition-colors duration-200"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[var(--muted)]">
                  {card.title}
                </p>

                <div className="rounded-xl bg-[var(--surface-blue)] p-3">
                  <Icon className="h-5 w-5 text-[var(--secondary)]" />
                </div>
              </div>

              <h2 className="mt-5 text-2xl font-bold text-[var(--foreground)]">
                {card.value}
              </h2>

              <p className="mt-2 text-xs text-[var(--muted)]">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Chart */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition-colors duration-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-[var(--surface-blue)] p-2">
                <BarChart3 className="h-5 w-5 text-[var(--secondary)]" />
              </div>

              <h2 className="text-lg font-bold text-[var(--foreground)]">
                Monthly Revenue
              </h2>
            </div>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Revenue generated from successfully validated payments.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[var(--surface-blue)] px-4 py-2">
            <TrendingUp className="h-4 w-4 text-[var(--secondary)]" />
            <span className="text-sm font-semibold text-[var(--foreground)]">
              {chartData.length} months
            </span>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="mt-8 flex min-h-[220px] flex-col items-center justify-center rounded-xl bg-[var(--surface-secondary)] px-4 text-center">
            <BarChart3 className="h-10 w-10 text-[var(--secondary)] opacity-60" />

            <p className="mt-3 font-semibold text-[var(--foreground)]">
              No revenue data available yet
            </p>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Monthly revenue will appear here after successful payments.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 space-y-6">
              {chartData.map((item) => {
                const revenue = Number(item.revenue) || 0;

                const barWidth =
                  maximumRevenue > 0
                    ? Math.max(
                        (revenue / maximumRevenue) * 100,
                        revenue > 0 ? 2 : 0
                      )
                    : 0;

                return (
                  <div
                    key={`${item.year}-${item.month}`}
                    className="space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--foreground)]">
                        {formatMonth(item.year, item.month)}
                      </span>

                      <div className="text-right">
                        <span className="text-sm font-bold text-[var(--foreground)]">
                          {formatCurrency(revenue)}
                        </span>

                        <span className="ml-2 text-xs text-[var(--muted)]">
                          ({item.payments} payments)
                        </span>
                      </div>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-[var(--surface-blue)]">
                      <div
                        className="h-full rounded-full bg-[var(--secondary)] transition-all duration-700"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
              <span className="text-sm text-[var(--muted)]">
                Total successful payment revenue
              </span>

              <span className="text-lg font-bold text-[var(--foreground)]">
                {formatCurrency(stats.totalRevenue)}
              </span>
            </div>
          </>
        )}
      </section>

      {/* Marketplace and Order Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Marketplace Overview
          </h2>

          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <Sprout className="h-4 w-4" />
                Open Batches
              </span>

              <span className="font-semibold text-[var(--foreground)]">
                {stats.openBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <Truck className="h-4 w-4" />
                Dispatched Batches
              </span>

              <span className="font-semibold text-[var(--foreground)]">
                {stats.dispatchedBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <CheckCircle2 className="h-4 w-4" />
                Delivered Batches
              </span>

              <span className="font-semibold text-[var(--foreground)]">
                {stats.deliveredBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <AlertCircle className="h-4 w-4" />
                Cancelled Batches
              </span>

              <span className="font-semibold text-[var(--foreground)]">
                {stats.cancelledBatches}
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Order Overview
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-4">
            {[
              { label: "Total Orders", value: stats.totalOrders },
              { label: "Paid Orders", value: stats.paidOrders },
              { label: "Pending Orders", value: stats.pendingOrders },
              {
                label: "Successful Payments",
                value: stats.successfulPayments,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-[var(--surface-blue)] p-4"
              >
                <p className="text-sm text-[var(--muted)]">{item.label}</p>

                <p className="mt-2 text-2xl font-bold text-[var(--foreground)]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Management */}
      <section>
        <h2 className="text-lg font-bold text-[var(--foreground)]">
          Quick Management
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Manage Crops",
              description: "Add and update crop information.",
              href: "/dashboard/admin/crops",
              icon: Sprout,
            },
            {
              title: "Manage Users",
              description: "Review users and verify operators.",
              href: "/dashboard/admin/users",
              icon: Users,
            },
            {
              title: "Manage Batches",
              description: "Monitor all harvest batches.",
              href: "/dashboard/admin/batches",
              icon: ShoppingBasket,
            },
            {
              title: "Transactions",
              description: "Review payment records and revenue.",
              href: "/dashboard/admin/transactions",
              icon: Wallet,
            },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <a
                key={action.title}
                href={action.href}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <Icon className="h-6 w-6 text-[var(--secondary)]" />

                <h3 className="mt-4 font-semibold text-[var(--foreground)]">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm text-[var(--muted)]">
                  {action.description}
                </p>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
