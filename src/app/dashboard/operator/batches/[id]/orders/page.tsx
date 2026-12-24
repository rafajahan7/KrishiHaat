"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import {
  ArrowLeft,
  Package,
  ShoppingBasket,
  Scale,
  Wallet,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Loader2,
  AlertCircle,
  RefreshCw,
  User,
} from "lucide-react";

interface Batch {
  _id: string;
  title: string;
  cropName: string;
  status: string;
  totalKg: number;
  availableKg: number;
}

interface Order {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  tranId: string;
}

interface Stats {
  totalOrders: number;
  confirmedOrders: number;
  totalKgSold: number;
  totalRevenue: number;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-purple-50 text-purple-700",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-red-50 text-red-700",
};

const paymentStyles: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700",
  unpaid: "bg-amber-50 text-amber-700",
  refund_pending: "bg-orange-50 text-orange-700",
};

export default function OperatorBatchOrdersPage() {
  const { data: session, isPending } = authClient.useSession();
  const params = useParams();
  const batchId = params.id as string;

  const [batch, setBatch] = useState<Batch | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    confirmedOrders: 0,
    totalKgSold: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/orders/operator/batch/${batchId}`,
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
          result.message || "Failed to load batch orders."
        );
      }

      setBatch(result.batch);
      setOrders(result.orders || []);

      setStats(
        result.stats || {
          totalOrders: 0,
          confirmedOrders: 0,
          totalKgSold: 0,
          totalRevenue: 0,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading orders."
      );
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    if (isPending || !session || !batchId) return;
    if (session.user.role !== "operator") return;

    fetchOrders();
  }, [session, isPending, batchId, fetchOrders]);

  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) =>
    `৳${Number(amount || 0).toLocaleString("en-BD")}`;

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#3E7C8A]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="py-20 text-center">
        <p className="text-[#64748B]">Please log in to continue.</p>
        <Link
          href="/login"
          className="mt-4 inline-block font-semibold text-[#3E7C8A]"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (session.user.role !== "operator") {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/operator/my-batches"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E7C8A] transition hover:text-[#203B59]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Batches
        </Link>

        <div className="mt-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3E7C8A]">
            Operator Workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#203B59]">
            Batch Orders
          </h1>

          <p className="mt-2 text-sm text-[#64748B]">
            Manage and review buyer orders for your harvest.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>

          <button
            onClick={fetchOrders}
            className="inline-flex shrink-0 items-center gap-1 font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      )}

      {batch && (
        <>
          {/* Batch Information */}
          <div className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3E7C8A]">
                  Selected Harvest
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#203B59]">
                  {batch.title}
                </h2>

                <p className="mt-1 text-sm text-[#64748B]">
                  {batch.cropName}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-xs font-bold capitalize ${
                  statusStyles[batch.status] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {batch.status}
              </span>
            </div>

            <div className="mt-5 grid gap-4 border-t border-[#E5EFF2] pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#94A3B8]">Total Quantity</p>
                <p className="mt-1 font-bold text-[#203B59]">
                  {Number(batch.totalKg || 0).toLocaleString("en-BD")} kg
                </p>
              </div>

              <div>
                <p className="text-xs text-[#94A3B8]">
                  Available Quantity
                </p>
                <p className="mt-1 font-bold text-[#203B59]">
                  {Number(batch.availableKg || 0).toLocaleString("en-BD")} kg
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                label: "Total Orders",
                value: stats.totalOrders.toLocaleString("en-BD"),
                icon: ShoppingBasket,
              },
              {
                label: "Confirmed Orders",
                value: stats.confirmedOrders.toLocaleString("en-BD"),
                icon: Package,
              },
              {
                label: "Total Kg Sold",
                value: `${stats.totalKgSold.toLocaleString("en-BD")} kg`,
                icon: Scale,
              },
              {
                label: "Kg Left",
                value: `${Number(batch.availableKg || 0).toLocaleString("en-BD")} kg`,
                icon: Package,
              },
              {
                label: "Batch Revenue",
                value: formatCurrency(stats.totalRevenue),
                icon: Wallet,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#E5EFF2] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#64748B]">
                      {item.label}
                    </p>

                    <div className="rounded-xl bg-[#E5EFF2] p-2.5">
                      <Icon className="h-5 w-5 text-[#3E7C8A]" />
                    </div>
                  </div>

                  <p className="mt-4 text-2xl font-bold text-[#203B59]">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Orders */}
          <div>
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#203B59]">
                  Buyer Orders
                </h2>

                <p className="mt-1 text-sm text-[#64748B]">
                  {orders.length} order{orders.length !== 1 ? "s" : ""} found
                  for this batch.
                </p>
              </div>

              <button
                onClick={fetchOrders}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2]"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Orders
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#C9DADD] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5EFF2]">
                  <ShoppingBasket className="h-8 w-8 text-[#3E7C8A]" />
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#203B59]">
                  No Orders Yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
                  Buyers' orders for this harvest batch will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => (
                  <article
                    key={order._id}
                    className="rounded-2xl border border-[#E5EFF2] bg-white p-5 shadow-sm sm:p-6"
                  >
                    {/* Order Header */}
                    <div className="flex flex-col gap-4 border-b border-[#E5EFF2] pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Order Reference
                        </p>

                        <p className="mt-1 break-all text-sm font-bold text-[#203B59]">
                          {order.tranId || order._id}
                        </p>

                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.status}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            paymentStyles[order.paymentStatus] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.paymentStatus === "refund_pending"
                            ? "Refund Pending"
                            : order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    {/* Buyer and Delivery Information */}
                    <div className="mt-5 grid gap-6 md:grid-cols-2">
                      <div>
                        <h3 className="mb-3 text-sm font-bold text-[#203B59]">
                          Buyer Information
                        </h3>

                        <div className="space-y-3 text-sm text-[#64748B]">
                          <p className="flex items-center gap-2">
                            <User className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                            {order.buyerName || "Not provided"}
                          </p>

                          <p className="flex items-center gap-2 break-all">
                            <Mail className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                            {order.buyerEmail}
                          </p>

                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                            {order.buyerPhone || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="mb-3 text-sm font-bold text-[#203B59]">
                          Delivery Information
                        </h3>

                        <div className="space-y-3 text-sm text-[#64748B]">
                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3E7C8A]" />
                            <span>
                              {order.deliveryAddress || "Address not provided"}
                              <br />
                              {order.deliveryDistrict || "District not provided"}
                            </span>
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                            Ordered: {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Order Amount */}
                    <div className="mt-5 grid gap-4 rounded-xl bg-[#F3F6F5] p-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-[#94A3B8]">
                          Ordered Quantity
                        </p>

                        <p className="mt-1 font-bold text-[#203B59]">
                          {order.quantityKg} kg
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#94A3B8]">
                          Product Price
                        </p>

                        <p className="mt-1 font-bold text-[#203B59]">
                          {formatCurrency(
                            order.quantityKg * order.pricePerKg
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#94A3B8]">
                          Delivery Charge
                        </p>

                        <p className="mt-1 font-bold text-[#203B59]">
                          {formatCurrency(order.deliveryCharge)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#64748B]">
                        Order Total
                      </p>

                      <p className="text-xl font-bold text-[#203B59]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}