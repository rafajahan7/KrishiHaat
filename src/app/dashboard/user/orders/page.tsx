
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  ArrowLeft,
  ShoppingBasket,
  Loader2,
  Package,
  CalendarDays,
  MapPin,
  RefreshCw,
} from "lucide-react";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  farmName?: string;
  quantityKg: number;
  totalAmount: number;
  harvestDate: string;
  status: string;
  paymentStatus: string;
  deliveryDistrict?: string;
  createdAt: string;
}

const filters = [
  "all",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
  "failed",
];

function statusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return "bg-blue-50 text-blue-700";
    case "dispatched":
      return "bg-amber-50 text-amber-700";
    case "delivered":
      return "bg-teal-50 text-teal-700";
    case "cancelled":
    case "failed":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function paymentStyle(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-teal-50 text-teal-700";
    case "refund_pending":
      return "bg-amber-50 text-amber-700";
    case "failed":
    case "cancelled":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function paymentLabel(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "Paid";
    case "refund_pending":
      return "Refund Pending";
    default:
      return "Unpaid";
  }
}

function formatDate(date: string) {
  if (!date) return "Not available";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function UserOrdersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    const controller = new AbortController();

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        if (!session?.user) {
          throw new Error(
            "Your session has expired. Please sign in again."
          );
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please sign in again."
          );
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
            result.message || "Failed to load your orders."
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
  }, [session?.user, isPending, refreshKey]);

  const filteredOrders =
    activeFilter === "all"
      ? orders
      : orders.filter(
          (order) => order.status.toLowerCase() === activeFilter
        );

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#3E7C8A]" size={32} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <Link
        href="/dashboard/user"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E7C8A] hover:text-[#203B59]"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-[#3E7C8A]">
          Buyer Workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#203B59]">
          My Orders
        </h1>

        <p className="mt-2 text-slate-500">
          Track your harvest purchases and order progress.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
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

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
              activeFilter === filter
                ? "bg-[#203B59] text-white"
                : "border border-[#DCE5E8] bg-white text-slate-600 hover:border-[#3E7C8A]"
            }`}
          >
            {filter === "all" ? "All Orders" : filter}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9D9DE] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5EFF2] text-[#3E7C8A]">
            <ShoppingBasket size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#203B59]">
            {orders.length === 0
              ? "No orders yet"
              : "No orders in this category"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {orders.length === 0
              ? "Your harvest orders will appear here when you place your first pre-order."
              : "Try selecting another order status to see your purchases."}
          </p>

          {orders.length === 0 && (
            <Link
              href="/batches"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#294D70]"
            >
              <ShoppingBasket size={18} />
              Browse Harvests
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => (
            <article
              key={order._id}
              className="overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm"
            >
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                <div className="h-48 w-full shrink-0 overflow-hidden rounded-xl bg-[#E5EFF2] sm:h-36 sm:w-44">
                  {order.image ? (
                    <img
                      src={order.image}
                      alt={order.cropName || order.batchTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#3E7C8A]">
                      <Package size={42} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#3E7C8A]">
                        {order.cropName}
                      </p>

                      <h2 className="mt-1 text-xl font-bold text-[#203B59]">
                        {order.batchTitle}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Farm: {order.farmName || "Not provided"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-400">
                        Quantity
                      </p>

                      <p className="mt-1 font-bold text-[#263448]">
                        {order.quantityKg} kg
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Total Amount
                      </p>

                      <p className="mt-1 font-bold text-[#203B59]">
                        ৳{Number(order.totalAmount).toLocaleString("en-BD")}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Harvest Date
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#263448]">
                        <CalendarDays size={15} />
                        {formatDate(order.harvestDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Delivery District
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#263448]">
                        <MapPin size={15} />
                        {order.deliveryDistrict || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EEF0] bg-[#F8FAFA] px-5 py-4 sm:px-6">
                <p className="text-xs text-slate-500">
                  Ordered {formatDate(order.createdAt)}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Payment:
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${paymentStyle(
                      order.paymentStatus
                    )}`}
                  >
                    {paymentLabel(order.paymentStatus)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
