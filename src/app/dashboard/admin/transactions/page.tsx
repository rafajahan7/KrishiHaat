"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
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
  AlertCircle,
} from "lucide-react";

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
  method?: string;
  buyerName?: string;
  buyerEmail?: string;
  operatorName?: string;
  operatorEmail?: string;
  cropName?: string;
  batchTitle?: string;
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

const formatMoney = (amount?: number) =>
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

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totals, setTotals] =
    useState<TransactionTotals>(emptyTotals);

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(
    async (signal: AbortSignal) => {
      try {
        setLoading(true);
        setError("");

        const { data, error: tokenError } = await authClient.token();

        if (signal.aborted) return;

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
            signal,
          }
        );

        const result = await response.json();

        if (signal.aborted) return;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load transactions."
          );
        }

        setTransactions(
          Array.isArray(result.data) ? result.data : []
        );

        setTotals({
          ...emptyTotals,
          ...(result.totals || {}),
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [filter, search]
  );

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      loadTransactions(controller.signal);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadTransactions, refreshKey]);

  const refreshTransactions = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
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
          onClick={refreshTransactions}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>

          <button
            onClick={refreshTransactions}
            disabled={loading}
            className="self-start rounded-lg border border-red-200 px-3 py-1.5 font-semibold transition hover:bg-red-100 disabled:opacity-50 sm:self-auto"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Total Transactions
            </p>
            <Receipt size={21} className="text-[#3E7C8A]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {Number(totals.totalTransactions || 0).toLocaleString("en-BD")}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Successful</p>
            <CheckCircle2 size={21} className="text-green-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {Number(totals.successfulTransactions || 0).toLocaleString("en-BD")}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Failed / Cancelled
            </p>
            <XCircle size={21} className="text-red-500" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {(
              Number(totals.failedTransactions || 0) +
              Number(totals.cancelledTransactions || 0)
            ).toLocaleString("en-BD")}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Total Valid Revenue
            </p>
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
              {search || filter !== "all"
                ? "Try changing your search or status filter."
                : "Payment records will appear here when available."}
            </p>

            {(search || filter !== "all") && (
              <button
                onClick={clearFilters}
                className="mt-4 rounded-xl bg-[#E5EFF2] px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#D5E4E8]"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => {
              const status = transaction.status;
              const StatusIcon = statusIcons[status] || Clock;

              const buyer =
                transaction.buyerName ||
                transaction.buyerEmail ||
                "Not available";

              const operator =
                transaction.operatorName ||
                transaction.operatorEmail ||
                "Not available";

              const paymentMethod =
                transaction.cardType ||
                transaction.method ||
                "Not available";

              return (
                <article
                  key={transaction._id}
                  className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm"
                >
                  {/* Transaction Header */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          <StatusIcon size={14} />
                          {status || "Unknown"}
                        </span>

                        <span className="text-xs text-[#718096]">
                          {formatDate(transaction.createdAt)}
                        </span>
                      </div>

                      <h3 className="mt-3 break-all font-semibold text-[#203B59]">
                        {transaction.tranId || "Unavailable"}
                      </h3>

                      <p className="mt-1 text-xs text-[#718096]">
                        Transaction ID
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-[#718096]">
                        Amount
                      </p>

                      <p className="mt-1 text-2xl font-bold text-[#203B59]">
                        {formatMoney(transaction.amount)}
                      </p>

                      <p className="text-xs text-[#718096]">
                        {transaction.currency || "BDT"}
                      </p>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  <div className="mt-5 grid gap-4 border-t border-[#E5EFF2] pt-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <Sprout size={15} />
                        Crop / Batch
                      </div>

                      <p className="text-sm font-semibold text-[#263448]">
                        {transaction.cropName ||
                          transaction.batchTitle ||
                          "Not available"}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <UserRound size={15} />
                        Buyer
                      </div>

                      <p className="break-all text-sm font-medium text-[#263448]">
                        {buyer}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <UserRound size={15} />
                        Operator
                      </div>

                      <p className="break-all text-sm font-medium text-[#263448]">
                        {operator}
                      </p>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#718096]">
                        <CreditCard size={15} />
                        Payment Method
                      </div>

                      <p className="text-sm font-medium text-[#263448]">
                        {paymentMethod}
                      </p>
                    </div>
                  </div>

                  {/* Additional IDs */}
                  {(transaction.orderId ||
                    transaction.batchId ||
                    transaction.valId) && (
                    <div className="mt-4 space-y-2 border-t border-[#E5EFF2] pt-3">
                      {transaction.orderId && (
                        <p className="break-all text-xs text-[#718096]">
                          Order ID: {transaction.orderId}
                        </p>
                      )}

                      {transaction.batchId && (
                        <p className="break-all text-xs text-[#718096]">
                          Batch ID: {transaction.batchId}
                        </p>
                      )}

                      {transaction.valId && (
                        <p className="break-all text-xs text-[#718096]">
                          Gateway Validation ID: {transaction.valId}
                        </p>
                      )}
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