"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Save,
  AlertCircle,
  Sprout,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

interface Batch {
  _id: string;
  title: string;
  description: string;
  image?: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: string;
}

export default function EditBatchPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const batchId = params.id;

  const { data: session, isPending } = authClient.useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    image: "",
    harvestDate: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "0",
  });

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "operator") {
      router.replace("/dashboard");
      return;
    }

    const controller = new AbortController();

    async function loadBatch() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/batches/${batchId}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Batch not found.");
        }

        const data: Batch = result.data;

        if (data.status !== "open") {
          throw new Error("Only open batches can be edited.");
        }

        setBatch(data);

        setForm({
          title: data.title || "",
          description: data.description || "",
          image: data.image || "",
          harvestDate: data.harvestDate
            ? new Date(data.harvestDate).toISOString().slice(0, 10)
            : "",
          totalKg: String(data.totalKg),
          pricePerKg: String(data.pricePerKg),
          minOrderKg: String(data.minOrderKg),
          deliveryCharge: String(data.deliveryCharge ?? 0),
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        const message =
          err instanceof Error ? err.message : "Failed to load batch.";

        setError(message);
        toast.error(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBatch();

    return () => controller.abort();
  }, [session, isPending, router, batchId]);

  const soldKg = batch
    ? batch.totalKg - batch.availableKg
    : 0;

  const newTotalKg = Number(form.totalKg);
  const estimatedAvailableKg = newTotalKg - soldKg;

  function handleChange(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function showError(message: string) {
    setError(message);
    toast.error(message);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || !batch) return;

    setError("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.harvestDate ||
      !form.totalKg ||
      !form.pricePerKg ||
      !form.minOrderKg
    ) {
      showError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isInteger(Number(form.totalKg)) ||
      Number(form.totalKg) <= 0
    ) {
      showError("Total quantity must be a positive whole number.");
      return;
    }

    if (Number(form.totalKg) < soldKg) {
      showError(
        `Total quantity cannot be less than ${soldKg} kg already sold.`
      );
      return;
    }

    if (
      !Number.isInteger(Number(form.minOrderKg)) ||
      Number(form.minOrderKg) <= 0 ||
      Number(form.minOrderKg) > Number(form.totalKg)
    ) {
      showError("Please enter a valid minimum order quantity.");
      return;
    }

    if (
      !Number.isFinite(Number(form.pricePerKg)) ||
      Number(form.pricePerKg) <= 0
    ) {
      showError("Price per kg must be greater than zero.");
      return;
    }

    if (
      !Number.isFinite(Number(form.deliveryCharge)) ||
      Number(form.deliveryCharge) < 0
    ) {
      showError("Delivery charge cannot be negative.");
      return;
    }

    const currentDate = new Date();
    const todayString = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    if (form.harvestDate < todayString) {
      showError("Harvest date cannot be in the past.");
      return;
    }

    try {
      setSaving(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error(
          "Authentication token not found. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/batches/${batchId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: form.title.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
            harvestDate: form.harvestDate,
            totalKg: Number(form.totalKg),
            pricePerKg: Number(form.pricePerKg),
            minOrderKg: Number(form.minOrderKg),
            deliveryCharge: Number(form.deliveryCharge),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update batch."
        );
      }

      toast.success("Harvest batch updated successfully.");

      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      showError(message);
    } finally {
      setSaving(false);
    }
  }

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#203B59]" />
      </div>
    );
  }

  if (error && !batch) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-4 h-10 w-10 text-[#D96C5F]" />
          <h2 className="text-xl font-semibold text-[#203B59]">
            Unable to edit batch
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            href="/dashboard/operator/my-batches"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3E7C8A]"
          >
            <ArrowLeft size={16} />
            Back to My Batches
          </Link>
        </div>
      </div>
    );
  }

  if (!batch) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <Link
          href="/dashboard/operator/my-batches"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#3E7C8A] hover:text-[#203B59]"
        >
          <ArrowLeft size={16} />
          Back to My Batches
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#E5EFF2] p-3 text-[#203B59]">
            <Sprout size={24} />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#203B59]">
              Edit Harvest Batch
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Update your harvest information and pricing.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE5E8] bg-[#E5EFF2] p-5">
        <p className="text-sm font-semibold text-[#203B59]">
          Quantity already sold: {soldKg} kg
        </p>
        <p className="mt-1 text-sm text-[#526579]">
          Your updated total quantity cannot be lower than the quantity
          already sold. Your remaining stock will be recalculated
          automatically.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-bold text-[#203B59]">
            Batch Information
          </h2>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Batch Title *
              </label>
              <input
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                placeholder="e.g. Fresh Himsagar Mango Harvest"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Description *
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
                required
                rows={4}
                className="w-full resize-y rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                placeholder="Describe your harvest..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Image URL
              </label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => handleChange("image", e.target.value)}
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                placeholder="https://example.com/harvest-image.jpg"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Harvest Date *
              </label>
              <input
                type="date"
                value={form.harvestDate}
                onChange={(e) =>
                  handleChange("harvestDate", e.target.value)
                }
                min={new Date().toISOString().slice(0, 10)}
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-bold text-[#203B59]">
            Quantity & Pricing
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Total Quantity (kg) *
              </label>
              <input
                type="number"
                min={soldKg}
                step="1"
                value={form.totalKg}
                onChange={(e) => handleChange("totalKg", e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Minimum Order (kg) *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.minOrderKg}
                onChange={(e) =>
                  handleChange("minOrderKg", e.target.value)
                }
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Price per kg (BDT) *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.pricePerKg}
                onChange={(e) =>
                  handleChange("pricePerKg", e.target.value)
                }
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Delivery Charge (BDT)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.deliveryCharge}
                onChange={(e) =>
                  handleChange("deliveryCharge", e.target.value)
                }
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F3F6F5] p-4">
            <p className="text-sm text-[#64748B]">
              Estimated available quantity after update
            </p>
            <p className="mt-1 text-2xl font-bold text-[#203B59]">
              {Number.isFinite(estimatedAvailableKg) &&
              estimatedAvailableKg >= 0
                ? estimatedAvailableKg
                : 0}{" "}
              kg
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/operator/my-batches"
            className="rounded-xl border border-[#DCE5E8] px-6 py-3 text-center text-sm font-semibold text-[#526579] hover:bg-[#F3F6F5]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}