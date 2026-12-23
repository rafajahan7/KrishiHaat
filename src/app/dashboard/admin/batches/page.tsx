
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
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

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api";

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

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBatches = useCallback(async () => {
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
        `${API_URL}/admin/batches?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load batches.");
      }

      setBatches(result.data || []);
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
      loadBatches();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadBatches]);

  const totalKg = batches.reduce(
    (sum, batch) => sum + Number(batch.totalKg || 0),
    0
  );

  const availableKg = batches.reduce(
    (sum, batch) => sum + Number(batch.availableKg || 0),
    0
  );

  const soldKg = totalKg - availableKg;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const statusStyles: Record<BatchStatus, string> = {
    open: "bg-green-100 text-green-700",
    dispatched: "bg-blue-100 text-blue-700",
    delivered: "bg-purple-100 text-purple-700",
    cancelled: "bg-red-100 text-red-700",
  };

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
          onClick={loadBatches}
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
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Total Batches</p>
            <Package size={21} className="text-[#3E7C8A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {batches.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Total Harvest</p>
            <Sprout size={21} className="text-[#3E7C8A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totalKg.toLocaleString()} kg
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Total Sold</p>
            <Scale size={21} className="text-[#3E7C8A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {soldKg.toLocaleString()} kg
          </p>
          <p className="mt-1 text-xs text-[#718096]">
            {availableKg.toLocaleString()} kg still available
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
            {batches.length} batch{batches.length !== 1 ? "es" : ""} found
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
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {batches.map((batch) => {
              const sold = Math.max(
                0,
                batch.totalKg - batch.availableKg
              );

              const progress =
                batch.totalKg > 0
                  ? Math.min(100, (sold / batch.totalKg) * 100)
                  : 0;

              return (
                <article
                  key={batch._id}
                  className="overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm"
                >
                  <div className="relative h-48 bg-[#E5EFF2]">
                    {batch.image ? (
                      <img
                        src={batch.image}
                        alt={batch.cropName}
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
                        statusStyles[batch.status]
                      }`}
                    >
                      {batch.status}
                    </span>

                    {batch.status === "open" &&
                      batch.availableKg <= 0 && (
                        <span className="absolute bottom-4 left-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
                          Sold Out
                        </span>
                      )}
                  </div>

                  <div className="space-y-4 p-5">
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

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-[#718096]">
                        <MapPin size={16} className="shrink-0" />
                        {batch.district || "Not specified"}
                      </div>

                      <div className="flex items-center gap-2 text-[#718096]">
                        <CalendarDays size={16} className="shrink-0" />
                        {formatDate(batch.harvestDate)}
                      </div>

                      <div className="flex items-center gap-2 text-[#718096]">
                        <UserRound size={16} className="shrink-0" />
                        {batch.operatorName}
                      </div>

                      <div className="flex items-center gap-2 text-[#718096]">
                        <Scale size={16} className="shrink-0" />
                        Min. {batch.minOrderKg} kg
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

                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-semibold text-[#203B59]">
                          {sold.toLocaleString()} kg sold
                        </span>
                        <span className="text-[#718096]">
                          {batch.availableKg.toLocaleString()} kg available
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#E5EFF2]">
                        <div
                          className="h-full rounded-full bg-[#3E7C8A] transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#E5EFF2] pt-4">
                      <div>
                        <p className="text-xs text-[#718096]">
                          Price per kg
                        </p>
                        <p className="text-xl font-bold text-[#203B59]">
                          ৳{batch.pricePerKg}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#718096]">
                          Total harvest
                        </p>
                        <p className="text-lg font-semibold text-[#203B59]">
                          {batch.totalKg.toLocaleString()} kg
                        </p>
                      </div>
                    </div>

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
