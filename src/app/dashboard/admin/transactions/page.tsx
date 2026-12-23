
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  CreditCard,
  Search,
  RefreshCw,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  Receipt,
  Sprout,
  UserRound,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api";

type PaymentStatus = "VALID" | "FAILED" | "CANCELLED";
type Filter = "all" | PaymentStatus;

type Transaction = {
  _id: string;
  orderId?: string;
  batchId?: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency?: string;
  status: PaymentStatus;
  cardType?: string;
  buyerEmail?: string;
  operatorEmail?: string;
  cropName?: string;
  createdAt?: string;
};

type TransactionTotals = {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  cancelledTransactions: number;
  totalRevenue: number;
};

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Successful", value: "VALID" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const emptyTotals: TransactionTotals = {
  totalTransactions: 0,
  successfulTransactions: 0,
  failedTransactions: 0,
  cancelledTransactions: 0,
  totalRevenue: 0,
};

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totals, setTotals] = useState<TransactionTotals>(emptyTotals);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please log in again.");
      }

      const params = new URLSearchParams();

      if (filter !== "all") {
        params.set("status", filter);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/admin/transactions?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load transactions."
        );
      }

      setTransactions(result.data || []);
      setTotals({
        ...emptyTotals,
        ...(result.totals || {}),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTransactions();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadTransactions]);

  const formatMoney = (amount: number) =>
    `৳${Number(amount || 0).toLocaleString("en-BD", {
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date?: string) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const statusStyles: Record<PaymentStatus, string> = {
    VALID: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-orange-100 text-orange-700",
  };

  const statusIcons: Record<PaymentStatus, typeof CheckCircle2> = {
    VALID: CheckCircle2,
    FAILED: XCircle,
    CANCELLED: Clock,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
            <CreditCard size={17} />
            FINANCIAL MANAGEMENT
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-[#718096]">
            Monitor payment records and marketplace revenue.
          </p>
        </div>

        <button
          onClick={loadTransactions}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Total Transactions</p>
            <Receipt size={21} className="text-[#3E7C8A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totals.totalTransactions.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Successful</p>
            <CheckCircle2 size={21} className="text-green-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totals.successfulTransactions.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Failed / Cancelled</p>
            <XCircle size={21} className="text-red-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {(
              totals.failedTransactions + totals.cancelledTransactions
            ).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Successful Revenue</p>
            <Wallet size={21} className="text-[#3E7C8A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {formatMoney(totals.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#718096]">
            From validated payments
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transaction ID, buyer, operator, or crop..."
              className="w-full rounded-xl border border-[#DCE5E8] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#3E7C8A]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? "bg-[#203B59] text-white"
                    : "bg-[#E5EFF2] text-[#203B59] hover:bg-[#D5E4E8]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Transaction List */}
      <section>
        <div className="mb-5">
          <h2 className="font-serif text-2xl font-bold text-[#203B59]">
            Payment History
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            {transactions.length} transaction
            {transactions.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin text-[#3E7C8A]"
              size={30}
            />
          </div>
        ) : transactions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white py-16 text-center">
            <CreditCard
              className="mx-auto mb-3 text-[#3E7C8A]"
              size={35}
            />
            <p className="font-semibold text-[#203B59]">
              No transactions found
            </p>
            <p className="mt-1 text-sm text-[#718096]">
              Payment records will appear here when available.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => {
              const StatusIcon =
                statusIcons[transaction.status] || Clock;

              return (
                <article
                  key={transaction._id}
                  className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[transaction.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          <StatusIcon size={14} />
                          {transaction.status}
                        </span>

                        <span className="text-xs text-[#718096]">
                          {formatDate(transaction.createdAt)}
                        </span>
                      </div>

                      <h3 className="mt-3 break-all font-semibold text-[#203B59]">
                        {transaction.tranId}
                      </h3>

                      <p className="mt-1 text-xs text-[#718096]">
                        Transaction ID
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-[#718096]">Amount</p>
                      <p className="mt-1 text-2xl font-bold text-[#203B59]">
                        {formatMoney(transaction.amount)}
                      </p>
                      <p className="text-xs text-[#718096]">
                        {transaction.currency || "BDT"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-[#E5EFF2] pt-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <Sprout size={15} />
                        Crop
                      </div>
                      <p className="text-sm font-semibold text-[#263448]">
                        {transaction.cropName || "Not available"}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <UserRound size={15} />
                        Buyer
                      </div>
                      <p className="break-all text-sm font-medium text-[#263448]">
                        {transaction.buyerEmail || "Not available"}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <Sprout size={15} />
                        Operator
                      </div>
                      <p className="break-all text-sm font-medium text-[#263448]">
                        {transaction.operatorEmail || "Not available"}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <CreditCard size={15} />
                        Payment Method
                      </div>
                      <p className="text-sm font-medium text-[#263448]">
                        {transaction.cardType || "Not available"}
                      </p>
                    </div>
                  </div>

                  {transaction.orderId && (
                    <div className="mt-4 border-t border-[#E5EFF2] pt-3">
                      <p className="break-all text-xs text-[#718096]">
                        Order ID: {transaction.orderId}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
