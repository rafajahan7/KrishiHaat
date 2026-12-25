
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
          <RefreshCw className="h-8 w-8 animate-spin text-[#3E7C8A]" />
          <p className="text-sm text-[#263448]/60">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 shrink-0 text-red-500" />

            <div>
              <h2 className="font-semibold text-red-800">
                Unable to load dashboard
              </h2>

              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#203B59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3E7C8A]"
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
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#3E7C8A]">
          Administration
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#203B59]">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-sm text-[#263448]/65">
          Monitor your marketplace, manage users, and track platform activity.
        </p>
      </div>

      {/* Pending Operator Notice */}
      {stats.pendingOperators > 0 && (
        <div className="flex items-start gap-4 rounded-2xl border border-[#F2BD55]/50 bg-[#F2BD55]/10 p-5">
          <Clock className="mt-1 h-6 w-6 shrink-0 text-[#A87816]" />

          <div>
            <h2 className="font-semibold text-[#203B59]">
              Operator verification required
            </h2>

            <p className="mt-1 text-sm text-[#263448]/70">
              You have {stats.pendingOperators} operator
              {stats.pendingOperators !== 1 ? "s" : ""} waiting for verification.
            </p>

            <a
              href="/dashboard/admin/users"
              className="mt-3 inline-block text-sm font-semibold text-[#203B59] underline underline-offset-4"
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
              className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#263448]/65">
                  {card.title}
                </p>

                <div className="rounded-xl bg-[#E5EFF2] p-3">
                  <Icon className="h-5 w-5 text-[#203B59]" />
                </div>
              </div>

              <h2 className="mt-5 text-2xl font-bold text-[#203B59]">
                {card.value}
              </h2>

              <p className="mt-2 text-xs text-[#263448]/55">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Chart */}
      <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-[#E5EFF2] p-2">
                <BarChart3 className="h-5 w-5 text-[#203B59]" />
              </div>

              <h2 className="text-lg font-bold text-[#203B59]">
                Monthly Revenue
              </h2>
            </div>

            <p className="mt-2 text-sm text-[#263448]/60">
              Revenue generated from successfully validated payments.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#E5EFF2]/70 px-4 py-2">
            <TrendingUp className="h-4 w-4 text-[#3E7C8A]" />
            <span className="text-sm font-semibold text-[#203B59]">
              {chartData.length} months
            </span>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="mt-8 flex min-h-[220px] flex-col items-center justify-center rounded-xl bg-[#F3F6F5] px-4 text-center">
            <BarChart3 className="h-10 w-10 text-[#3E7C8A]/50" />

            <p className="mt-3 font-semibold text-[#203B59]">
              No revenue data available yet
            </p>

            <p className="mt-1 text-sm text-[#263448]/60">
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
                      <span className="text-sm font-semibold text-[#203B59]">
                        {formatMonth(item.year, item.month)}
                      </span>

                      <div className="text-right">
                        <span className="text-sm font-bold text-[#203B59]">
                          {formatCurrency(revenue)}
                        </span>

                        <span className="ml-2 text-xs text-[#263448]/50">
                          ({item.payments} payments)
                        </span>
                      </div>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-[#E5EFF2]">
                      <div
                        className="h-full rounded-full bg-[#3E7C8A] transition-all duration-700"
                        style={{
                          width: `${barWidth}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EFF2] pt-5">
              <span className="text-sm text-[#263448]/60">
                Total successful payment revenue
              </span>

              <span className="text-lg font-bold text-[#203B59]">
                {formatCurrency(stats.totalRevenue)}
              </span>
            </div>
          </>
        )}
      </section>

      {/* Marketplace and Order Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#203B59]">
            Marketplace Overview
          </h2>

          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[#263448]/70">
                <Sprout className="h-4 w-4" />
                Open Batches
              </span>

              <span className="font-semibold text-[#203B59]">
                {stats.openBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[#263448]/70">
                <Truck className="h-4 w-4" />
                Dispatched Batches
              </span>

              <span className="font-semibold text-[#203B59]">
                {stats.dispatchedBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[#263448]/70">
                <CheckCircle2 className="h-4 w-4" />
                Delivered Batches
              </span>

              <span className="font-semibold text-[#203B59]">
                {stats.deliveredBatches}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-[#263448]/70">
                <AlertCircle className="h-4 w-4" />
                Cancelled Batches
              </span>

              <span className="font-semibold text-[#203B59]">
                {stats.cancelledBatches}
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#203B59]">
            Order Overview
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#E5EFF2]/70 p-4">
              <p className="text-sm text-[#263448]/65">Total Orders</p>

              <p className="mt-2 text-2xl font-bold text-[#203B59]">
                {stats.totalOrders}
              </p>
            </div>

            <div className="rounded-xl bg-[#E5EFF2]/70 p-4">
              <p className="text-sm text-[#263448]/65">Paid Orders</p>

              <p className="mt-2 text-2xl font-bold text-[#203B59]">
                {stats.paidOrders}
              </p>
            </div>

            <div className="rounded-xl bg-[#E5EFF2]/70 p-4">
              <p className="text-sm text-[#263448]/65">Pending Orders</p>

              <p className="mt-2 text-2xl font-bold text-[#203B59]">
                {stats.pendingOrders}
              </p>
            </div>

            <div className="rounded-xl bg-[#E5EFF2]/70 p-4">
              <p className="text-sm text-[#263448]/65">
                Successful Payments
              </p>

              <p className="mt-2 text-2xl font-bold text-[#203B59]">
                {stats.successfulPayments}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Quick Management */}
      <section>
        <h2 className="text-lg font-bold text-[#203B59]">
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
                className="rounded-2xl border border-[#E5EFF2] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <Icon className="h-6 w-6 text-[#3E7C8A]" />

                <h3 className="mt-4 font-semibold text-[#203B59]">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm text-[#263448]/60">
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
