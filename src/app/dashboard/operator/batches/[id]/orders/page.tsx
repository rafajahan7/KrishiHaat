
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
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  confirmed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  dispatched: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  delivered: "bg-purple-500/10 text-purple-700 dark:text-purple-300",
  failed: "bg-red-500/10 text-red-700 dark:text-red-300",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-300",
};

const paymentStyles: Record<string, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  unpaid: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  refund_pending: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
};

const surfaceClass =
  "rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm";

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
        throw new Error(result.message || "Failed to load batch orders.");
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
        <Loader2 className="h-8 w-8 animate-spin text-[var(--secondary)]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="py-20 text-center">
        <p className="text-[var(--muted)]">
          Please log in to continue.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block font-semibold text-[var(--secondary)]"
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
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)] transition hover:opacity-75"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Batches
        </Link>

        <div className="mt-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--secondary)]">
            Operator Workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">
            Batch Orders
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage and review buyer orders for your harvest.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300">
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
          <div className={`${surfaceClass} p-6`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  Selected Harvest
                </p>

                <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
                  {batch.title}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {batch.cropName}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-xs font-bold capitalize ${
                  statusStyles[batch.status] ||
                  "bg-gray-500/10 text-gray-600 dark:text-gray-300"
                }`}
              >
                {batch.status}
              </span>
            </div>

            <div className="mt-5 grid gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--muted)]">
                  Total Quantity
                </p>
                <p className="mt-1 font-bold text-[var(--foreground)]">
                  {Number(batch.totalKg || 0).toLocaleString("en-BD")} kg
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">
                  Available Quantity
                </p>
                <p className="mt-1 font-bold text-[var(--foreground)]">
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
                  className={`${surfaceClass} p-5`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[var(--muted)]">
                      {item.label}
                    </p>

                    <div className="rounded-xl bg-[var(--surface-blue)] p-2.5">
                      <Icon className="h-5 w-5 text-[var(--secondary)]" />
                    </div>
                  </div>

                  <p className="mt-4 text-2xl font-bold text-[var(--foreground)]">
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
                <h2 className="text-xl font-bold text-[var(--foreground)]">
                  Buyer Orders
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {orders.length} order{orders.length !== 1 ? "s" : ""} found
                  for this batch.
                </p>
              </div>

              <button
                onClick={fetchOrders}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Orders
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-blue)]">
                  <ShoppingBasket className="h-8 w-8 text-[var(--secondary)]" />
                </div>

                <h3 className="mt-5 text-xl font-bold text-[var(--foreground)]">
                  No Orders Yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                  Buyers&apos; orders for this harvest batch will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => (
                  <article
                    key={order._id}
                    className={`${surfaceClass} p-5 sm:p-6`}
                  >
                    {/* Order Header */}
                    <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                          Order Reference
                        </p>

                        <p className="mt-1 break-all text-sm font-bold text-[var(--foreground)]">
                          {order.tranId || order._id}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                            statusStyles[order.status] ||
                            "bg-gray-500/10 text-gray-600 dark:text-gray-300"
                          }`}
                        >
                          {order.status}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            paymentStyles[order.paymentStatus] ||
                            "bg-gray-500/10 text-gray-600 dark:text-gray-300"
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
                        <h3 className="mb-3 text-sm font-bold text-[var(--foreground)]">
                          Buyer Information
                        </h3>

                        <div className="space-y-3 text-sm text-[var(--muted)]">
                          <p className="flex items-center gap-2">
                            <User className="h-4 w-4 shrink-0 text-[var(--secondary)]" />
                            {order.buyerName || "Not provided"}
                          </p>

                          <p className="flex items-center gap-2 break-all">
                            <Mail className="h-4 w-4 shrink-0 text-[var(--secondary)]" />
                            {order.buyerEmail}
                          </p>

                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4 shrink-0 text-[var(--secondary)]" />
                            {order.buyerPhone || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="mb-3 text-sm font-bold text-[var(--foreground)]">
                          Delivery Information
                        </h3>

                        <div className="space-y-3 text-sm text-[var(--muted)]">
                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--secondary)]" />
                            <span>
                              {order.deliveryAddress || "Address not provided"}
                              <br />
                              {order.deliveryDistrict || "District not provided"}
                            </span>
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--secondary)]" />
                            Ordered: {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Order Amount */}
                    <div className="mt-5 grid gap-4 rounded-xl bg-[var(--surface-secondary)] p-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Ordered Quantity
                        </p>

                        <p className="mt-1 font-bold text-[var(--foreground)]">
                          {order.quantityKg} kg
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Product Price
                        </p>

                        <p className="mt-1 font-bold text-[var(--foreground)]">
                          {formatCurrency(
                            order.quantityKg * order.pricePerKg
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Delivery Charge
                        </p>

                        <p className="mt-1 font-bold text-[var(--foreground)]">
                          {formatCurrency(order.deliveryCharge)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--muted)]">
                        Order Total
                      </p>

                      <p className="text-xl font-bold text-[var(--foreground)]">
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
