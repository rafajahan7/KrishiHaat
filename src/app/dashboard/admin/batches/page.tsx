"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  Package,
  Search,
  RefreshCw,
  Loader2,
  MapPin,
  CalendarDays,
  Sprout,
  UserRound,
  Scale,
  AlertCircle,
} from "lucide-react";

type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

type Batch = {
  _id: string;
  title: string;
  cropName: string;
  category?: string;
  description?: string;
  image?: string;
  district?: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName?: string;
  createdAt?: string;
};

type Filter = "all" | BatchStatus;

const filters: { label: string; value: Filter }[] = [
  { label: "All Batches", value: "all" },
  { label: "Open", value: "open" },
  { label: "Dispatched", value: "dispatched" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const statusStyles: Record<BatchStatus, string> = {
  open: "bg-green-100 text-green-700",
  dispatched: "bg-blue-100 text-blue-700",
  delivered: "bg-purple-100 text-purple-700",
  cancelled: "bg-red-100 text-red-700",
};

const getNumber = (value: number | undefined) =>
  Number.isFinite(Number(value)) ? Number(value) : 0;

const formatDate = (date?: string) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBatches = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (signal?.aborted) return;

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
        `${API_URL}/admin/batches?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
          signal,
        }
      );

      const result = await response.json();

      if (signal?.aborted) return;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load batches.");
      }

      setBatches(Array.isArray(result.data) ? result.data : []);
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
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [filter, search]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      loadBatches(controller.signal);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadBatches]);

  const totalKg = batches.reduce(
    (sum, batch) => sum + getNumber(batch.totalKg),
    0
  );

  const availableKg = batches.reduce(
    (sum, batch) => sum + getNumber(batch.availableKg),
    0
  );

  const soldKg = batches.reduce(
    (sum, batch) =>
      sum +
      Math.max(
        0,
        getNumber(batch.totalKg) - getNumber(batch.availableKg)
      ),
    0
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
            <Package size={17} />
            MARKETPLACE MANAGEMENT
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Harvest Batches
          </h1>

          <p className="mt-2 text-sm text-[#718096]">
            Monitor all harvest batches posted by farmer operators.
          </p>
        </div>

        <button
          onClick={() => loadBatches()}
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
            onClick={() => loadBatches()}
            disabled={loading}
            className="self-start rounded-lg border border-red-200 px-3 py-1.5 font-semibold transition hover:bg-red-100 disabled:opacity-50 sm:self-auto"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Matching Batches
            </p>
            <Package size={21} className="text-[#3E7C8A]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {batches.length}
          </p>

          <p className="mt-1 text-xs text-[#718096]">
            Based on current filters
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Matching Harvest
            </p>
            <Sprout size={21} className="text-[#3E7C8A]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totalKg.toLocaleString("en-BD")} kg
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Matching Sold Quantity
            </p>
            <Scale size={21} className="text-[#3E7C8A]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {soldKg.toLocaleString("en-BD")} kg
          </p>

          <p className="mt-1 text-xs text-[#718096]">
            {availableKg.toLocaleString("en-BD")} kg still available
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
              placeholder="Search crop, batch, operator, farm, or district..."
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

      {/* Batch List */}
      <section>
        <div className="mb-5">
          <h2 className="font-serif text-2xl font-bold text-[#203B59]">
            All Harvest Listings
          </h2>

          <p className="mt-1 text-sm text-[#718096]">
            {batches.length} batch
            {batches.length !== 1 ? "es" : ""} found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin text-[#3E7C8A]"
              size={30}
            />
          </div>
        ) : batches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white py-16 text-center">
            <Package
              className="mx-auto mb-3 text-[#3E7C8A]"
              size={35}
            />

            <p className="font-semibold text-[#203B59]">
              No batches found
            </p>

            <p className="mt-1 text-sm text-[#718096]">
              Try changing your search or status filter.
            </p>

            {(search || filter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 rounded-xl bg-[#E5EFF2] px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#D5E4E8]"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {batches.map((batch) => {
              const batchTotal = getNumber(batch.totalKg);
              const batchAvailable = getNumber(batch.availableKg);

              const sold = Math.max(
                0,
                batchTotal - batchAvailable
              );

              const progress =
                batchTotal > 0
                  ? Math.min(100, (sold / batchTotal) * 100)
                  : 0;

              return (
                <article
                  key={batch._id}
                  className="overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm"
                >
                  {/* Image and Status */}
                  <div className="relative h-48 bg-[#E5EFF2]">
                    {batch.image ? (
                      <img
                        src={batch.image}
                        alt={batch.cropName || batch.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Sprout
                          size={45}
                          className="text-[#3E7C8A]"
                        />
                      </div>
                    )}

                    <span
                      className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        statusStyles[batch.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {batch.status || "Unknown"}
                    </span>

                    {batch.status === "open" &&
                      batchAvailable <= 0 && (
                        <span className="absolute bottom-4 left-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
                          Sold Out
                        </span>
                      )}
                  </div>

                  <div className="space-y-4 p-5">
                    {/* Batch Information */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#3E7C8A]">
                        {batch.category || "Harvest"}
                      </p>

                      <h3 className="mt-1 font-serif text-2xl font-bold text-[#203B59]">
                        {batch.title}
                      </h3>

                      <p className="mt-1 text-sm text-[#718096]">
                        {batch.cropName}
                      </p>
                    </div>

                    {/* Batch Details */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex min-w-0 items-center gap-2 text-[#718096]">
                        <MapPin size={16} className="shrink-0" />
                        <span className="truncate">
                          {batch.district || "Not specified"}
                        </span>
                      </div>

                      <div className="flex min-w-0 items-center gap-2 text-[#718096]">
                        <CalendarDays size={16} className="shrink-0" />
                        <span>{formatDate(batch.harvestDate)}</span>
                      </div>

                      <div className="flex min-w-0 items-center gap-2 text-[#718096]">
                        <UserRound size={16} className="shrink-0" />
                        <span className="truncate">
                          {batch.operatorName || "Unknown operator"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[#718096]">
                        <Scale size={16} className="shrink-0" />
                        Min. {getNumber(batch.minOrderKg)} kg
                      </div>
                    </div>

                    {batch.farmName && (
                      <p className="text-sm text-[#718096]">
                        Farm:{" "}
                        <span className="font-medium text-[#263448]">
                          {batch.farmName}
                        </span>
                      </p>
                    )}

                    {/* Sold Quantity */}
                    <div>
                      <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#203B59]">
                          {sold.toLocaleString("en-BD")} kg sold
                        </span>

                        <span className="text-[#718096]">
                          {batchAvailable.toLocaleString("en-BD")} kg available
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#E5EFF2]">
                        <div
                          className="h-full rounded-full bg-[#3E7C8A] transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-[#718096]">
                        Total: {batchTotal.toLocaleString("en-BD")} kg
                      </p>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-center justify-between border-t border-[#E5EFF2] pt-4">
                      <div>
                        <p className="text-xs text-[#718096]">
                          Price per kg
                        </p>

                        <p className="text-xl font-bold text-[#203B59]">
                          ৳{getNumber(batch.pricePerKg).toLocaleString("en-BD")}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#718096]">
                          Total Harvest
                        </p>

                        <p className="text-lg font-semibold text-[#203B59]">
                          {batchTotal.toLocaleString("en-BD")} kg
                        </p>
                      </div>
                    </div>

                    {/* Operator Email */}
                    <div className="border-t border-[#E5EFF2] pt-3">
                      <p className="break-all text-xs text-[#718096]">
                        Operator: {batch.operatorEmail}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}