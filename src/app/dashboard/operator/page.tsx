
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import {
  Sprout,
  Package,
  Scale,
  Wallet,
  Plus,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface DashboardStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export default function OperatorDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<DashboardStats>({
    totalBatches: 0,
    openBatches: 0,
    totalKgSold: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const { data, error: tokenError } = await authClient.token();

        if (tokenError || !data?.token) {
          throw new Error("Could not authenticate your request.");
        }

        const response = await fetch(
          `${API_URL}/batches/my-stats`,
          {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load dashboard statistics."
          );
        }

        setStats(result.stats || result.data || result);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => controller.abort();
  }, [isPending]);

  const statCards = [
    {
      title: "Total Batches",
      value: stats.totalBatches,
      icon: Package,
      description: "Harvest batches you've created",
    },
    {
      title: "Open Batches",
      value: stats.openBatches,
      icon: Sprout,
      description: "Currently available batches",
    },
    {
      title: "Total Kg Sold",
      value: `${stats.totalKgSold} kg`,
      icon: Scale,
      description: "Quantity purchased by buyers",
    },
    {
      title: "Total Revenue",
      value: `৳${stats.totalRevenue.toLocaleString("en-BD")}`,
      icon: Wallet,
      description: "Revenue from successful payments",
    },
  ];

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--secondary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary)]">
          Operator Workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[var(--primary)]">
          Welcome, {session?.user?.name || "Operator"}!
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Manage your harvest batches and keep track of your sales.
        </p>
      </div>

      {/* Verification notice */}
      {session?.user?.isVerified !== true && (
        <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />

          <div>
            <h2 className="font-semibold text-[var(--primary)]">
              Verification Pending
            </h2>

            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
              Your operator account is waiting for admin verification.
              You can create harvest batches after your account has been verified.
            </p>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-[var(--primary)]">
          Your Performance
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-[var(--surface-blue)] p-3">
                    <Icon className="h-6 w-6 text-[var(--secondary)]" />
                  </div>
                </div>

                <p className="mt-5 text-sm font-medium text-[var(--muted)]">
                  {item.title}
                </p>

                <p className="mt-1 text-2xl font-bold text-[var(--primary)]">
                  {item.value}
                </p>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-[var(--primary)]">
          Quick Actions
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/dashboard/operator/add-batch"
            className="group flex items-center justify-between rounded-2xl bg-[#203B59] p-6 text-white transition hover:bg-[#294D70]"
          >
            <div>
              <div className="mb-3 inline-flex rounded-xl bg-white/10 p-3">
                <Plus className="h-6 w-6" />
              </div>

              <h3 className="text-lg font-semibold">
                Add New Harvest Batch
              </h3>

              <p className="mt-1 text-sm text-white/70">
                List your upcoming harvest for buyers.
              </p>
            </div>

            <ArrowRight className="h-6 w-6 transition group-hover:translate-x-1" />
          </Link>

          <Link
            href="/dashboard/operator/my-batches"
            className="group flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--secondary)]"
          >
            <div>
              <div className="mb-3 inline-flex rounded-xl bg-[var(--surface-blue)] p-3">
                <Package className="h-6 w-6 text-[var(--secondary)]" />
              </div>

              <h3 className="text-lg font-semibold text-[var(--primary)]">
                Manage My Batches
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                View and manage your harvest listings.
              </p>
            </div>

            <ArrowRight className="h-6 w-6 text-[var(--secondary)] transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
