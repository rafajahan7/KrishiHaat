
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
  FileText,
} from "lucide-react";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  farmName?: string;

  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;

  deliveryAddress?: string;
  deliveryDistrict?: string;

  quantityKg: number;
  pricePerKg?: number;
  deliveryCharge?: number;
  totalAmount: number;

  harvestDate: string;
  status: string;
  paymentStatus: string;
  tranId?: string;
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
      return "bg-blue-500/10 text-blue-600 dark:text-blue-300";
    case "dispatched":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-300";
    case "delivered":
      return "bg-teal-500/10 text-teal-600 dark:text-teal-300";
    case "cancelled":
    case "failed":
      return "bg-red-500/10 text-red-600 dark:text-red-300";
    default:
      return "bg-[var(--surface-blue)] text-[var(--muted)]";
  }
}

function paymentStyle(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-teal-500/10 text-teal-600 dark:text-teal-300";
    case "refund_pending":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-300";
    case "failed":
    case "cancelled":
      return "bg-red-500/10 text-red-600 dark:text-red-300";
    default:
      return "bg-[var(--surface-blue)] text-[var(--muted)]";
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

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

// Escape dynamic values before inserting them into the invoice HTML.
function escapeHtml(value: unknown) {
  return String(value ?? "Not provided").replace(
    /[&<>"']/g,
    (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };

      return entities[character];
    }
  );
}

// Generate a printable invoice for a successfully paid order.
function downloadInvoice(order: Order) {
  if (order.paymentStatus?.toLowerCase() !== "paid") {
    toast.error("An invoice is available only for paid orders.");
    return;
  }

  const invoiceWindow = window.open(
    "",
    "_blank",
    "width=900,height=750"
  );

  if (!invoiceWindow) {
    toast.error("Please allow pop-ups to download your invoice.");
    return;
  }

  const subtotal =
    Number(order.quantityKg) * Number(order.pricePerKg || 0);

  const deliveryCharge = Number(order.deliveryCharge || 0);

  const invoiceDate = formatDate(order.createdAt);

  const invoiceHTML = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        <title>Invoice - ${escapeHtml(order._id)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 40px 20px;
            font-family: Arial, Helvetica, sans-serif;
            color: #243447;
            background: #f3f6f5;
          }

          .invoice {
            max-width: 800px;
            margin: 0 auto;
            padding: 48px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
          }

          .header {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            padding-bottom: 28px;
            border-bottom: 3px solid #203b59;
          }

          .brand {
            color: #203b59;
            font-size: 30px;
            font-weight: 800;
            letter-spacing: -1px;
          }

          .brand span {
            color: #3e7c8a;
          }

          .subtitle {
            margin-top: 8px;
            color: #64748b;
            font-size: 13px;
          }

          .invoice-heading {
            text-align: right;
          }

          .invoice-heading h1 {
            margin: 0;
            color: #203b59;
            font-size: 28px;
          }

          .paid {
            display: inline-block;
            margin-top: 10px;
            padding: 6px 14px;
            border-radius: 20px;
            background: #dcfce7;
            color: #166534;
            font-size: 12px;
            font-weight: 700;
          }

          .meta {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            margin: 30px 0;
          }

          .section-title {
            margin-bottom: 10px;
            color: #3e7c8a;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .meta p {
            margin: 6px 0;
            font-size: 13px;
            line-height: 1.5;
            overflow-wrap: anywhere;
          }

          .muted {
            color: #64748b;
          }

          table {
            width: 100%;
            margin-top: 30px;
            border-collapse: collapse;
          }

          th {
            padding: 13px 10px;
            background: #203b59;
            color: #ffffff;
            font-size: 11px;
            text-align: left;
          }

          td {
            padding: 15px 10px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 13px;
            vertical-align: top;
          }

          .right {
            text-align: right;
          }

          .totals {
            width: 300px;
            max-width: 100%;
            margin: 25px 0 0 auto;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            gap: 15px;
            padding: 9px 0;
            font-size: 13px;
          }

          .grand-total {
            margin-top: 8px;
            padding: 15px 0;
            border-top: 2px solid #203b59;
            color: #203b59;
            font-size: 19px;
            font-weight: 800;
          }

          .payment-info {
            margin-top: 35px;
            padding: 18px;
            background: #f3f6f5;
            border-radius: 8px;
            font-size: 12px;
            line-height: 1.8;
          }

          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #64748b;
            font-size: 12px;
            line-height: 1.7;
          }

          .print-button {
            display: block;
            margin: 20px auto;
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            background: #203b59;
            color: white;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
          }

          @media print {
            @page {
              size: A4;
              margin: 12mm;
            }

            body {
              padding: 0;
              background: white;
            }

            .invoice {
              max-width: none;
              padding: 15px;
              border: none;
            }

            .print-button {
              display: none;
            }

            .payment-info {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }

            th {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }

          @media (max-width: 600px) {
            body {
              padding: 10px;
            }

            .invoice {
              padding: 20px;
            }

            .header {
              flex-direction: column;
            }

            .invoice-heading {
              text-align: left;
            }

            .meta {
              grid-template-columns: 1fr;
            }
          }
        </style>
      </head>

      <body>
        <div class="invoice">
          <div class="header">
            <div>
              <div class="brand">Krishi<span>Haat</span></div>
              <p class="subtitle">Farm-to-Home Harvest Platform</p>
            </div>

            <div class="invoice-heading">
              <h1>INVOICE</h1>
              <span class="paid">PAYMENT COMPLETED</span>
            </div>
          </div>

          <div class="meta">
            <div>
              <div class="section-title">Invoice Details</div>
              <p><strong>Order ID:</strong> ${escapeHtml(order._id)}</p>
              <p><strong>Invoice Date:</strong> ${escapeHtml(invoiceDate)}</p>
              <p><strong>Transaction ID:</strong> ${escapeHtml(order.tranId || "Not available")}</p>
            </div>

            <div>
              <div class="section-title">Buyer Information</div>
              <p><strong>${escapeHtml(order.buyerName)}</strong></p>
              <p>${escapeHtml(order.buyerEmail)}</p>
              <p>${escapeHtml(order.buyerPhone)}</p>
            </div>

            <div>
              <div class="section-title">Delivery Information</div>
              <p>${escapeHtml(order.deliveryAddress)}</p>
              <p>${escapeHtml(order.deliveryDistrict)}</p>
            </div>

            <div>
              <div class="section-title">Harvest Information</div>
              <p><strong>${escapeHtml(order.batchTitle)}</strong></p>
              <p>Crop: ${escapeHtml(order.cropName)}</p>
              <p>Farm: ${escapeHtml(order.farmName || "Not provided")}</p>
              <p>Harvest Date: ${escapeHtml(formatDate(order.harvestDate))}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th class="right">Amount</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>
                  <strong>${escapeHtml(order.batchTitle)}</strong><br />
                  <span class="muted">${escapeHtml(order.cropName)}</span>
                </td>
                <td>${escapeHtml(order.quantityKg)} kg</td>
                <td>${formatCurrency(Number(order.pricePerKg || 0))}</td>
                <td class="right">${formatCurrency(subtotal)}</td>
              </tr>
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal</span>
              <strong>${formatCurrency(subtotal)}</strong>
            </div>

            <div class="total-row">
              <span>Delivery Charge</span>
              <strong>${formatCurrency(deliveryCharge)}</strong>
            </div>

            <div class="total-row grand-total">
              <span>Total Paid</span>
              <span>${formatCurrency(Number(order.totalAmount))}</span>
            </div>
          </div>

          <div class="payment-info">
            <strong>Payment Status:</strong> Paid<br />
            <strong>Order Status:</strong> ${escapeHtml(order.status)}<br />
            <strong>Payment Reference:</strong> ${escapeHtml(order.tranId || "Not available")}
          </div>

          <div class="footer">
            Thank you for choosing KrishiHaat!<br />
            Supporting farmers, connecting harvests with homes.
            <br /><br />
            This is a computer-generated invoice.
          </div>
        </div>

        <button class="print-button" onclick="window.print()">
          Print / Save as PDF
        </button>
      </body>
    </html>
  `;

  invoiceWindow.document.open();
  invoiceWindow.document.write(invoiceHTML);
  invoiceWindow.document.close();

  toast.success("Invoice opened successfully. Choose Save as PDF to download.");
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
          My Orders
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          Track your harvest purchases and order progress.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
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
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--secondary)] hover:text-[var(--primary)]"
            }`}
          >
            {filter === "all" ? "All Orders" : filter}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-[var(--secondary)]">
            <ShoppingBasket size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[var(--primary)]">
            {orders.length === 0
              ? "No orders yet"
              : "No orders in this category"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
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
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-colors duration-200"
            >
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                <div className="h-48 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-blue)] sm:h-36 sm:w-44">
                  {order.image ? (
                    <img
                      src={order.image}
                      alt={order.cropName || order.batchTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--secondary)]">
                      <Package size={42} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                        {order.cropName}
                      </p>

                      <h2 className="mt-1 text-xl font-bold text-[var(--primary)]">
                        {order.batchTitle}
                      </h2>

                      <p className="mt-1 text-sm text-[var(--muted)]">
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
                      <p className="text-xs text-[var(--muted)]">
                        Quantity
                      </p>

                      <p className="mt-1 font-bold text-[var(--foreground)]">
                        {order.quantityKg} kg
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        Total Amount
                      </p>

                      <p className="mt-1 font-bold text-[var(--primary)]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        Harvest Date
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                        <CalendarDays size={15} />
                        {formatDate(order.harvestDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        Delivery District
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                        <MapPin size={15} />
                        {order.deliveryDistrict || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-secondary)] px-5 py-4 sm:px-6">
                <p className="text-xs text-[var(--muted)]">
                  Ordered {formatDate(order.createdAt)}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--muted)]">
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

                  {order.paymentStatus?.toLowerCase() === "paid" && (
                    <button
                      onClick={() => downloadInvoice(order)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#203B59] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#294D70]"
                    >
                      <FileText size={15} />
                      Download Invoice
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
