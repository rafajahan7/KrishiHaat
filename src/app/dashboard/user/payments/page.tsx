
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  ArrowLeft,
  Wallet,
  Loader2,
  Receipt,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

interface Payment {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  cropName: string;
  amount: number;
  currency?: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  cardType?: string;
  method?: string;
  createdAt: string;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "VALID":
      return "bg-teal-500/10 text-teal-600 dark:text-teal-400";
    case "FAILED":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    case "CANCELLED":
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400";
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
}

function PaymentStatusIcon({ status }: { status: string }) {
  if (status === "VALID") {
    return <CheckCircle2 size={15} />;
  }

  if (status === "FAILED") {
    return <XCircle size={15} />;
  }

  return <Clock size={15} />;
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function UserPaymentsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalValidPayments, setTotalValidPayments] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    const controller = new AbortController();

    async function loadPayments() {
      try {
        setLoading(true);
        setError("");

        if (!session?.user) {
          throw new Error("Please log in to view your payment history.");
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(
          `${API_URL}/payments/my-payments`,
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
            result.message || "Failed to load payment history."
          );
        }

        setPayments(result.payments || []);
        setTotalValidPayments(
          Number(result.totalValidPayments) || 0
        );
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

    loadPayments();

    return () => controller.abort();
  }, [session?.user, isPending, refreshKey]);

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
    <div className="mx-auto max-w-7xl space-y-7">
      <Link
        href="/dashboard/user"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)] transition hover:text-[var(--primary)]"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          Buyer Workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[var(--primary)]">
          Payment History
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          Review your harvest payment transactions.
        </p>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          <p>{error}</p>

          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="inline-flex shrink-0 items-center gap-2 font-semibold"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[var(--surface-blue)] p-3 text-[var(--secondary)]">
            <Wallet size={24} />
          </div>

          <div>
            <p className="text-sm text-[var(--muted)]">
              Total Successful Payments
            </p>

            <p className="mt-1 text-3xl font-bold text-[var(--primary)]">
              ৳{Number(totalValidPayments).toLocaleString("en-BD")}
            </p>
          </div>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-[var(--secondary)]">
            <Receipt size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[var(--primary)]">
            No payment records yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
            Your payment transactions will appear here once payments are
            processed.
          </p>

          <Link
            href="/dashboard/user/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#294D70]"
          >
            View My Orders
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop payment table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wider text-[var(--muted)]">
                  <tr>
                    <th className="px-6 py-4">Crop / Batch</th>
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-[var(--surface-secondary)]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-[var(--primary)]">
                          {payment.cropName || "Harvest purchase"}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {payment.batchId || "—"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-mono text-xs text-[var(--foreground)]">
                          {payment.tranId}
                        </p>
                      </td>

                      <td className="px-6 py-5 font-bold text-[var(--primary)]">
                        ৳{Number(payment.amount).toLocaleString("en-BD")}
                      </td>

                      <td className="px-6 py-5 text-sm text-[var(--foreground)]">
                        {payment.method || payment.cardType || "Not available"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                            payment.status
                          )}`}
                        >
                          <PaymentStatusIcon status={payment.status} />
                          {payment.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-[var(--muted)]">
                        {formatDate(payment.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile payment cards */}
          <div className="space-y-4 md:hidden">
            {payments.map((payment) => (
              <article
                key={payment._id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                      {payment.cropName || "Harvest purchase"}
                    </p>

                    <p className="mt-1 break-all font-mono text-xs text-[var(--muted)]">
                      {payment.tranId}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                      payment.status
                    )}`}
                  >
                    <PaymentStatusIcon status={payment.status} />
                    {payment.status}
                  </span>
                </div>

                <div className="mt-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-[var(--muted)]">Amount</p>

                    <p className="mt-1 text-xl font-bold text-[var(--primary)]">
                      ৳{Number(payment.amount).toLocaleString("en-BD")}
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {payment.method || payment.cardType || "Method unavailable"}
                    </p>
                  </div>

                  <p className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    <CalendarDays size={14} />
                    {formatDate(payment.createdAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
