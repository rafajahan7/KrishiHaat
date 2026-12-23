
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  Sprout,
  Plus,
  Loader2,
  RefreshCw,
  Package,
  CalendarDays,
  MapPin,
  Weight,
  Banknote,
  Eye,
} from "lucide-react";

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api";

type Batch = {
  _id: string;
  title: string;
  cropName: string;
  category: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
  createdAt: string;
};

export default function OperatorBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBatches() {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`${API_URL}/batches/my-batches`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load your batches.");
      }

      setBatches(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBatches();
  }, []);

  const statusStyles: Record<Batch["status"], string> = {
    open: "bg-green-100 text-green-700",
    dispatched: "bg-blue-100 text-blue-700",
    delivered: "bg-[#E5EFF2] text-[#3E7C8A]",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
              <Sprout size={17} />
              OPERATOR DASHBOARD
            </div>

            <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
              My Harvest Batches
            </h1>

            <p className="mt-2 text-sm text-[#718096]">
              Manage and monitor the harvest batches published by your farm.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadBatches}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] hover:bg-[#E5EFF2] disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              href="/operator/batches/new"
              className="flex items-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A]"
            >
              <Plus size={18} />
              Publish Harvest
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Batches", value: batches.length },
            {
              label: "Open",
              value: batches.filter((b) => b.status === "open").length,
            },
            {
              label: "Dispatched",
              value: batches.filter((b) => b.status === "dispatched").length,
            },
            {
              label: "Delivered",
              value: batches.filter((b) => b.status === "delivered").length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#DCE5E8] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#718096]">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-[#203B59]">
                {loading ? "—" : item.value}
              </p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <Loader2 size={32} className="animate-spin text-[#3E7C8A]" />
          </div>
        ) : batches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white px-5 py-16 text-center">
            <Package
              size={42}
              className="mx-auto mb-4 text-[#3E7C8A]"
            />
            <h2 className="font-serif text-2xl font-bold text-[#203B59]">
              No harvest batches yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718096]">
              Publish your first upcoming harvest so buyers can discover and
              pre-order directly from your farm.
            </p>
            <Link
              href="/operator/batches/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3E7C8A]"
            >
              <Plus size={17} />
              Publish Your First Harvest
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <article
                key={batch._id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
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
                      <Sprout size={44} className="text-[#3E7C8A]" />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[batch.status]}`}
                  >
                    {batch.status}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="mb-2 w-fit rounded-full bg-[#E5EFF2] px-3 py-1 text-xs font-semibold text-[#3E7C8A]">
                    {batch.category}
                  </span>

                  <h2 className="font-serif text-xl font-bold text-[#203B59]">
                    {batch.title}
                  </h2>

                  <p className="mt-1 text-sm text-[#718096]">
                    {batch.cropName}
                  </p>

                  <div className="mt-4 space-y-3 border-t border-[#E5EFF2] pt-4 text-sm text-[#536477]">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-[#3E7C8A]" />
                      {batch.district}
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-[#3E7C8A]" />
                      Harvest: {batch.harvestDate}
                    </div>

                    <div className="flex items-center gap-2">
                      <Weight size={16} className="text-[#3E7C8A]" />
                      {batch.availableKg} kg available / {batch.totalKg} kg
                    </div>

                    <div className="flex items-center gap-2">
                      <Banknote size={16} className="text-[#3E7C8A]" />
                      ৳{batch.pricePerKg} / kg
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E5EFF2] pt-4">
                    <div>
                      <p className="text-xs text-[#718096]">Minimum order</p>
                      <p className="font-bold text-[#203B59]">
                        {batch.minOrderKg} kg
                      </p>
                    </div>

                    <Link
                      href={`/batches/${batch._id}`}
                      className="flex items-center gap-2 rounded-lg bg-[#E5EFF2] px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#D5E4E8]"
                    >
                      <Eye size={16} />
                      View
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
