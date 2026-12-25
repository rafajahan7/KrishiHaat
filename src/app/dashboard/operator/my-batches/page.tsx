"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import {
  Plus,
  Package,
  Sprout,
  MapPin,
  CalendarDays,
  Scale,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Pencil,
  Truck,
  CheckCircle2,
  XCircle,
  Trash2,
  AlertTriangle,
} from "lucide-react";

interface Batch {
  _id: string;
  title: string;
  cropName: string;
  category: string;
  description: string;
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
}

type BatchStatus = "dispatched" | "delivered" | "cancelled";

interface StatusConfirmation {
  batch: Batch;
  status: BatchStatus;
}

const statusStyles: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-purple-50 text-purple-700",
  cancelled: "bg-red-50 text-red-700",
};

export default function MyBatchesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingBatchId, setUpdatingBatchId] = useState("");
  const [deletingBatchId, setDeletingBatchId] = useState("");

  const [batchToDelete, setBatchToDelete] = useState<Batch | null>(null);
  const [statusConfirmation, setStatusConfirmation] =
    useState<StatusConfirmation | null>(null);

  const fetchBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const response = await fetch(`${API_URL}/batches/my-batches`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load your batches.");
      }

      setBatches(result.data || []);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while loading batches.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session) return;
    if (session.user.role !== "operator") return;

    fetchBatches();
  }, [session, isPending, fetchBatches]);

  // Open the status confirmation modal.
  const requestStatusChange = (
    batch: Batch,
    newStatus: BatchStatus
  ) => {
    setStatusConfirmation({
      batch,
      status: newStatus,
    });
  };

  // Execute the status change after confirmation.
  const handleStatusChange = async () => {
    if (!statusConfirmation) return;

    const { batch, status: newStatus } = statusConfirmation;
    const batchId = batch._id;

    try {
      setUpdatingBatchId(batchId);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/batches/${batchId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update batch status."
        );
      }

      toast.success(
        newStatus === "dispatched"
          ? "Batch marked as dispatched successfully."
          : newStatus === "delivered"
            ? "Batch marked as delivered successfully."
            : "Batch cancelled successfully."
      );

      setStatusConfirmation(null);
      await fetchBatches();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update batch status.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingBatchId("");
    }
  };

  // Delete batch after confirmation.
  const handleDeleteBatch = async () => {
    if (!batchToDelete) return;

    const batchId = batchToDelete._id;

    try {
      setDeletingBatchId(batchId);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const response = await fetch(`${API_URL}/batches/${batchId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete this batch."
        );
      }

      setBatches((current) =>
        current.filter((batch) => batch._id !== batchId)
      );

      setBatchToDelete(null);
      toast.success("Harvest batch deleted successfully.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete this batch.";

      setError(message);
      setBatchToDelete(null);
      toast.error(message);
    } finally {
      setDeletingBatchId("");
    }
  };

  const filteredBatches =
    filter === "all"
      ? batches
      : batches.filter((batch) => batch.status === filter);

  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (isPending || !session || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#3E7C8A]" />
      </div>
    );
  }

  if (session.user.role !== "operator") {
    return null;
  }

  const statusDetails = statusConfirmation
    ? {
        dispatched: {
          title: "Mark Batch as Dispatched?",
          description:
            "Confirm that this harvest batch has been dispatched. Its status will change to dispatched.",
          button: "Confirm Dispatch",
          icon: Truck,
          color: "bg-blue-600 hover:bg-blue-700",
          iconColor: "text-blue-600",
          iconBackground: "bg-blue-50",
        },
        delivered: {
          title: "Mark Batch as Delivered?",
          description:
            "Confirm that this harvest batch has been delivered successfully to its buyers.",
          button: "Confirm Delivery",
          icon: CheckCircle2,
          color: "bg-purple-600 hover:bg-purple-700",
          iconColor: "text-purple-600",
          iconBackground: "bg-purple-50",
        },
        cancelled: {
          title: "Cancel Harvest Batch?",
          description:
            "Are you sure you want to cancel this batch? Paid orders may become Refund Pending, depending on the backend cancellation rules.",
          button: "Confirm Cancellation",
          icon: XCircle,
          color: "bg-red-600 hover:bg-red-700",
          iconColor: "text-red-600",
          iconBackground: "bg-red-50",
        },
      }[statusConfirmation.status]
    : null;

  const StatusIcon = statusDetails?.icon;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3E7C8A]">
            Operator Workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#203B59]">
            My Harvest Batches
          </h1>

          <p className="mt-2 text-sm text-[#64748B]">
            View and keep track of all your harvest listings.
          </p>
        </div>

        <Link
          href="/dashboard/operator/add-batch"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2BD55] px-5 py-3 text-sm font-bold text-[#203B59] transition hover:bg-[#E8AD3D]"
        >
          <Plus className="h-5 w-5" />
          Add New Batch
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>

          <button
            onClick={fetchBatches}
            className="inline-flex shrink-0 items-center gap-1 font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Batches", value: batches.length, icon: Package },
          {
            label: "Open Batches",
            value: batches.filter((b) => b.status === "open").length,
            icon: Sprout,
          },
          {
            label: "Dispatched",
            value: batches.filter((b) => b.status === "dispatched").length,
            icon: Scale,
          },
          {
            label: "Delivered",
            value: batches.filter((b) => b.status === "delivered").length,
            icon: CalendarDays,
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

              <p className="mt-4 text-3xl font-bold text-[#203B59]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All Batches", value: "all" },
          { label: "Open", value: "open" },
          { label: "Dispatched", value: "dispatched" },
          { label: "Delivered", value: "delivered" },
          { label: "Cancelled", value: "cancelled" },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-[#203B59] text-white"
                : "border border-[#DCE5E8] bg-white text-[#64748B] hover:border-[#3E7C8A]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Batch list */}
      {filteredBatches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9DADD] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5EFF2]">
            <Package className="h-8 w-8 text-[#3E7C8A]" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#203B59]">
            {batches.length === 0
              ? "No harvest batches yet"
              : "No batches in this category"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
            {batches.length === 0
              ? "You haven't created any harvest listings. Add your first batch to make your harvest available to buyers."
              : "There are no batches matching this status filter."}
          </p>

          {batches.length === 0 && (
            <Link
              href="/dashboard/operator/add-batch"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F2BD55] px-5 py-3 text-sm font-bold text-[#203B59] transition hover:bg-[#E8AD3D]"
            >
              <Plus className="h-5 w-5" />
              Create Your First Batch
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredBatches.map((batch) => {
            const soldKg = Math.max(
              0,
              batch.totalKg - batch.availableKg
            );

            const soldPercentage =
              batch.totalKg > 0
                ? Math.min(100, (soldKg / batch.totalKg) * 100)
                : 0;

            const isUpdating = updatingBatchId === batch._id;
            const isDeleting = deletingBatchId === batch._id;

            return (
              <article
                key={batch._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E5EFF2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* Image */}
                <div className="relative h-48 bg-[#E5EFF2]">
                  {batch.image ? (
                    <img
                      src={batch.image}
                      alt={batch.cropName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Sprout className="h-14 w-14 text-[#3E7C8A]" />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      batch.availableKg <= 0 && batch.status === "open"
                        ? "bg-amber-100 text-amber-800"
                        : statusStyles[batch.status] ||
                          "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {batch.availableKg <= 0 && batch.status === "open"
                      ? "Sold Out"
                      : batch.status}
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3E7C8A]">
                    {batch.category}
                  </p>

                  <h2 className="mt-2 line-clamp-2 text-lg font-bold text-[#203B59]">
                    {batch.title}
                  </h2>

                  <p className="mt-1 text-sm text-[#64748B]">
                    {batch.cropName}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-[#64748B]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                      {batch.district}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 shrink-0 text-[#3E7C8A]" />
                      Harvest: {formatDate(batch.harvestDate)}
                    </p>
                  </div>

                  {/* Quantity */}
                  <div className="mt-5 rounded-xl bg-[#F3F6F5] p-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748B]">Available</span>
                      <span className="font-bold text-[#203B59]">
                        {batch.availableKg} / {batch.totalKg} kg
                      </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#DCE5E8]">
                      <div
                        className="h-full rounded-full bg-[#3E7C8A] transition-all"
                        style={{ width: `${soldPercentage}%` }}
                      />
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-[#64748B]">
                      <span>Sold: {soldKg} kg</span>
                      <span>{Math.round(soldPercentage)}%</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-[#94A3B8]">
                        Selling Price
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#203B59]">
                        ৳{batch.pricePerKg.toLocaleString("en-BD")}
                        <span className="text-sm font-medium text-[#64748B]">
                          {" "}/ kg
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#94A3B8]">
                        Minimum Order
                      </p>

                      <p className="mt-1 font-semibold text-[#203B59]">
                        {batch.minOrderKg} kg
                      </p>
                    </div>
                  </div>

                  {/* Batch actions */}
                  <div className="mt-5 space-y-2">
                    {batch.status === "open" && (
                      <>
                        <Link
                          href={`/dashboard/operator/batches/${batch._id}/edit`}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#F2BD55] px-4 py-3 text-sm font-bold text-[#203B59] transition hover:bg-[#E8AD3D]"
                        >
                          <Pencil className="h-4 w-4" />
                          Edit Batch
                        </Link>

                        <button
                          onClick={() =>
                            requestStatusChange(batch, "dispatched")
                          }
                          disabled={
                            isUpdating ||
                            batch.availableKg === batch.totalKg
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Truck className="h-4 w-4" />
                          )}
                          Mark as Dispatched
                        </button>

                        <button
                          onClick={() =>
                            requestStatusChange(batch, "cancelled")
                          }
                          disabled={isUpdating}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Batch
                        </button>
                      </>
                    )}

                    {batch.status === "dispatched" && (
                      <button
                        onClick={() =>
                          requestStatusChange(batch, "delivered")
                        }
                        disabled={isUpdating}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm font-bold text-purple-700 transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Mark as Delivered
                      </button>
                    )}
                  </div>

                  {/* View Orders */}
                  <Link
                    href={`/dashboard/operator/my-batches/${batch._id}`}
                    className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#294E70]"
                  >
                    <Package className="h-4 w-4" />
                    View Orders
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {/* View Batch Details */}
                  <Link
                    href={`/batches/${batch._id}`}
                    className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:border-[#3E7C8A] hover:bg-[#E5EFF2]"
                  >
                    View Batch Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {/* Delete Batch */}
                  <button
                    onClick={() => setBatchToDelete(batch)}
                    disabled={isDeleting || isUpdating}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Batch
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Status confirmation modal */}
      {statusConfirmation && statusDetails && StatusIcon && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-confirmation-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${statusDetails.iconBackground}`}
            >
              <StatusIcon
                className={`h-7 w-7 ${statusDetails.iconColor}`}
              />
            </div>

            <h2
              id="status-confirmation-title"
              className="mt-4 text-center text-xl font-bold text-[#203B59]"
            >
              {statusDetails.title}
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-[#64748B]">
              {statusDetails.description}
            </p>

            <div className="mt-4 rounded-xl bg-[#F3F6F5] p-3 text-center">
              <p className="text-xs text-[#64748B]">Selected batch</p>
              <p className="mt-1 font-semibold text-[#203B59]">
                {statusConfirmation.batch.title}
              </p>
            </div>

            {statusConfirmation.status === "cancelled" && (
              <div className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Paid orders may require refunds after cancellation.
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setStatusConfirmation(null)}
                disabled={updatingBatchId === statusConfirmation.batch._id}
                className="flex-1 rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm font-semibold text-[#64748B] transition hover:bg-[#F3F6F5] disabled:opacity-50"
              >
                Go Back
              </button>

              <button
                onClick={handleStatusChange}
                disabled={updatingBatchId === statusConfirmation.batch._id}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${statusDetails.color}`}
              >
                {updatingBatchId === statusConfirmation.batch._id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  statusDetails.button
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {batchToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-batch-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 className="h-7 w-7 text-red-600" />
            </div>

            <h2
              id="delete-batch-title"
              className="mt-4 text-center text-xl font-bold text-[#203B59]"
            >
              Delete Harvest Batch?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-[#64748B]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#203B59]">
                {batchToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              A batch with protected order records or pending refunds may
              not be eligible for deletion. The server will check this
              before deleting.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setBatchToDelete(null)}
                disabled={deletingBatchId === batchToDelete._id}
                className="flex-1 rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm font-semibold text-[#64748B] transition hover:bg-[#F3F6F5] disabled:opacity-50"
              >
                Keep Batch
              </button>

              <button
                onClick={handleDeleteBatch}
                disabled={deletingBatchId === batchToDelete._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingBatchId === batchToDelete._id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Confirm Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}