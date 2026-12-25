"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  MapPin,
  Package,
  ShoppingBasket,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import PublicLayout from "@/components/shared/PublicLayout";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  harvestDate: string;
  farmName: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  createdAt: string;
  tranId: string;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "confirmed":
    case "delivered":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    case "dispatched":
      return "bg-blue-100 text-blue-700";
    case "failed":
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getPaymentStyle(status: string) {
  switch (status) {
    case "paid":
      return "bg-green-100 text-green-700";
    case "refund_pending":
      return "bg-amber-100 text-amber-700";
    case "failed":
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function formatDate(date: string, includeTime = false) {
  if (!date) return "Not available";

  const parsedDate = new Date(
    includeTime ? date : `${date}T00:00:00`
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD");
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          toast.info("Please log in to view your orders.");
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `${API_URL}/orders/my-orders`,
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
            result.message || "Failed to retrieve your orders."
          );
        }

        setOrders(result.orders || []);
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

    loadOrders();

    return () => controller.abort();
  }, [refreshKey]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="flex min-h-[65vh] items-center justify-center bg-[#F3F6F5]">
          <div className="text-center">
            <Loader2
              className="mx-auto animate-spin text-[#3E7C8A]"
              size={36}
            />
            <p className="mt-4 text-sm text-slate-500">
              Loading your orders...
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <main className="min-h-screen bg-[#F3F6F5] px-4 py-10 text-[#263448]">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/batches"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#3E7C8A] hover:text-[#203B59]"
          >
            <ArrowLeft size={17} />
            Browse harvests
          </Link>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#3E7C8A]">
                Your activity
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#203B59]">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Track your harvest pre-orders and payment status.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm">
              <Package className="text-[#3E7C8A]" size={22} />

              <div>
                <p className="text-xs text-slate-500">Total orders</p>
                <p className="text-xl font-bold text-[#203B59]">
                  {orders.length}
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 sm:flex-row sm:items-center sm:justify-between">
              <p>{error}</p>

              <button
                onClick={() =>
                  setRefreshKey((previous) => previous + 1)
                }
                className="inline-flex shrink-0 items-center gap-2 font-semibold"
              >
                <RefreshCw size={15} />
                Retry
              </button>
            </div>
          )}

          {!error && orders.length === 0 ? (
            <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E5EFF2]">
                <ShoppingBasket size={30} className="text-[#3E7C8A]" />
              </div>

              <h2 className="mt-5 text-xl font-bold text-[#203B59]">
                No orders yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                You haven't pre-ordered any harvests yet. Explore fresh
                harvests directly from farmer groups.
              </p>

              <Link
                href="/batches"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#3E7C8A]"
              >
                <ShoppingBasket size={18} />
                Browse harvests
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="grid md:grid-cols-[190px_1fr]">
                    <div className="h-48 bg-[#E5EFF2] md:h-full">
                      {order.image ? (
                        <img
                          src={order.image}
                          alt={order.cropName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full min-h-40 items-center justify-center text-slate-400">
                          <Package size={38} />
                        </div>
                      )}
                    </div>

                    <div className="p-5 md:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#3E7C8A]">
                            {order.cropName}
                          </p>

                          <h2 className="mt-1 text-xl font-bold text-[#203B59]">
                            {order.batchTitle}
                          </h2>

                          <p className="mt-1 text-sm text-slate-500">
                            Farm: {order.farmName || "Local farmer"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                          >
                            {order.status}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStyle(order.paymentStatus)}`}
                          >
                            {order.paymentStatus.replace("_", " ")}
                          </span>
                        </div>
                      </div>

                      <div className="my-5 grid gap-4 border-y border-slate-100 py-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            Quantity ordered
                          </p>

                          <p className="mt-1 font-semibold">
                            {order.quantityKg} kg
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Total amount
                          </p>

                          <p className="mt-1 font-bold text-[#203B59]">
                            ৳{Number(order.totalAmount).toLocaleString("en-BD")}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Harvest date
                          </p>

                          <p className="mt-1 flex items-center gap-1 font-medium">
                            <CalendarDays size={15} />
                            {formatDate(order.harvestDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Delivery district
                          </p>

                          <p className="mt-1 flex items-center gap-1 font-medium">
                            <MapPin size={15} />
                            {order.deliveryDistrict || "Not available"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-400">
                            Transaction ID
                          </p>

                          <p className="mt-1 text-xs font-medium text-slate-600">
                            {order.tranId || "Not available"}
                          </p>
                        </div>

                        <p className="text-xs text-slate-400">
                          Ordered {formatDate(order.createdAt, true)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}