
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Sprout,
  ImagePlus,
  CalendarDays,
  Package,
  Scale,
  Wallet,
  Truck,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api";

interface Crop {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
}

interface BatchForm {
  cropId: string;
  title: string;
  description: string;
  image: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
}

const initialForm: BatchForm = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "0",
};

export default function NewBatchPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [crops, setCrops] = useState<Crop[]>([]);
  const [form, setForm] = useState<BatchForm>(initialForm);

  const [loadingCrops, setLoadingCrops] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [today, setToday] = useState("");

  // Calculate today's date after the component mounts.
  // This avoids Next.js prerendering errors.
  useEffect(() => {
    const currentDate = new Date();

    const todayString = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(todayString);
  }, []);

  const isVerified = session?.user?.isVerified === true;

  // Authentication and role protection
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "operator") {
      router.replace("/dashboard");
    }
  }, [session, isPending, router]);

  // Fetch active crops
  useEffect(() => {
    if (isPending || !session || session.user.role !== "operator") {
      return;
    }

    const fetchCrops = async () => {
      try {
        setLoadingCrops(true);
        setError("");

        const response = await fetch(`${API_URL}/crops`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load crops.");
        }

        setCrops(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load available crops."
        );
      } finally {
        setLoadingCrops(false);
      }
    };

    fetchCrops();
  }, [session, isPending]);

  const selectedCrop = crops.find(
    (crop) => crop._id === form.cropId
  );

  const updateField = (
    field: keyof BatchForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const estimatedTotal =
    Number(form.totalKg) > 0 &&
    Number(form.pricePerKg) > 0
      ? Number(form.totalKg) * Number(form.pricePerKg) +
        Number(form.deliveryCharge || 0)
      : 0;

  // Create harvest batch
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isVerified) {
      setError(
        "Your operator account must be verified before creating a batch."
      );
      return;
    }

    if (!form.cropId) {
      setError("Please select a crop.");
      return;
    }

    if (
      !Number.isInteger(Number(form.totalKg)) ||
      Number(form.totalKg) <= 0
    ) {
      setError("Total quantity must be a positive whole number.");
      return;
    }

    if (
      !Number.isInteger(Number(form.minOrderKg)) ||
      Number(form.minOrderKg) <= 0
    ) {
      setError("Minimum order must be a positive whole number.");
      return;
    }

    if (Number(form.minOrderKg) > Number(form.totalKg)) {
      setError("Minimum order cannot exceed total quantity.");
      return;
    }

    if (
      !Number.isFinite(Number(form.pricePerKg)) ||
      Number(form.pricePerKg) <= 0
    ) {
      setError("Price per kg must be greater than zero.");
      return;
    }

    if (
      !Number.isFinite(Number(form.deliveryCharge)) ||
      Number(form.deliveryCharge) < 0
    ) {
      setError("Delivery charge cannot be negative.");
      return;
    }

    // Validate harvest date using the browser's local date.
    const currentDate = new Date();

    const todayString = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    if (!form.harvestDate || form.harvestDate < todayString) {
      setError("Please select today or a future harvest date.");
      return;
    }

    try {
      setSubmitting(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const payload = {
        ...form,
        totalKg: Number(form.totalKg),
        pricePerKg: Number(form.pricePerKg),
        minOrderKg: Number(form.minOrderKg),
        deliveryCharge: Number(form.deliveryCharge || 0),
      };

      const response = await fetch(`${API_URL}/batches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to create harvest batch."
        );
      }

      setSuccess("Your harvest batch was created successfully!");

      setForm(initialForm);

      setTimeout(() => {
        router.push("/dashboard/operator");
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the batch."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#3E7C8A]" />
      </div>
    );
  }

  if (session.user.role !== "operator") {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/operator"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#64748B] transition hover:text-[#3E7C8A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#E5EFF2] p-3">
            <Sprout className="h-7 w-7 text-[#3E7C8A]" />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3E7C8A]">
              Operator Workspace
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#203B59]">
              Add Harvest Batch
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-[#64748B]">
          Share your upcoming harvest with buyers. Provide accurate
          crop, harvest, quantity, and pricing information.
        </p>
      </div>

      {/* Verification notice */}
      {!isVerified && (
        <div className="flex gap-3 rounded-2xl border border-[#F2BD55] bg-[#FFF8E8] p-5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#B58A35]" />

          <div>
            <h2 className="font-semibold text-[#203B59]">
              Verification Required
            </h2>

            <p className="mt-1 text-sm leading-6 text-[#64748B]">
              Your account is waiting for admin verification.
              You cannot create harvest batches until your account
              has been verified.
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Crop information */}
        <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#203B59]">
              Crop Information
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Select the crop you are planning to harvest.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="cropId"
                className="mb-2 block text-sm font-semibold text-[#263448]"
              >
                Select Crop <span className="text-red-500">*</span>
              </label>

              <select
                id="cropId"
                value={form.cropId}
                onChange={(event) => {
                  const cropId = event.target.value;
                  const crop = crops.find(
                    (item) => item._id === cropId
                  );

                  setForm((previous) => ({
                    ...previous,
                    cropId,
                    title: crop
                      ? `${crop.name} Harvest`
                      : previous.title,
                    image: crop?.image || "",
                  }));
                }}
                disabled={loadingCrops || !isVerified}
                required
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm text-[#263448] outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              >
                <option value="">
                  {loadingCrops
                    ? "Loading crops..."
                    : "Choose an active crop"}
                </option>

                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name} — {crop.category}
                  </option>
                ))}
              </select>

              {!loadingCrops && crops.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  No active crops are available. Please contact the admin.
                </p>
              )}
            </div>

            {selectedCrop && (
              <div className="flex items-center gap-4 rounded-xl bg-[#E5EFF2]/60 p-4">
                {selectedCrop.image ? (
                  <img
                    src={selectedCrop.image}
                    alt={selectedCrop.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#E5EFF2]">
                    <Sprout className="h-7 w-7 text-[#3E7C8A]" />
                  </div>
                )}

                <div>
                  <p className="font-semibold text-[#203B59]">
                    {selectedCrop.name}
                  </p>

                  <p className="text-sm text-[#64748B]">
                    {selectedCrop.category}
                    {selectedCrop.season
                      ? ` · ${selectedCrop.season}`
                      : ""}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-[#263448]"
              >
                Batch Title <span className="text-red-500">*</span>
              </label>

              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="e.g. Fresh Himsagar Mango Harvest"
                required
                maxLength={100}
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-[#263448]"
              >
                Description <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the quality, freshness, and details of your harvest..."
                required
                rows={4}
                maxLength={1000}
                disabled={!isVerified}
                className="w-full resize-y rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />

              <p className="mt-1 text-right text-xs text-[#94A3B8]">
                {form.description.length}/1000
              </p>
            </div>

            <div>
              <label
                htmlFor="image"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <ImagePlus className="h-4 w-4 text-[#3E7C8A]" />
                Batch Image URL
              </label>

              <input
                id="image"
                type="url"
                value={form.image}
                onChange={(event) =>
                  updateField("image", event.target.value)
                }
                placeholder="https://example.com/harvest-image.jpg"
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />

              <p className="mt-2 text-xs text-[#94A3B8]">
                Optional. If left empty, the selected crop's image will be used.
              </p>
            </div>
          </div>
        </section>

        {/* Harvest information */}
        <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#203B59]">
              Harvest Details
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Tell buyers when and how much you expect to harvest.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="harvestDate"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <CalendarDays className="h-4 w-4 text-[#3E7C8A]" />
                Harvest Date <span className="text-red-500">*</span>
              </label>

              <input
                id="harvestDate"
                type="date"
                min={today}
                value={form.harvestDate}
                onChange={(event) =>
                  updateField("harvestDate", event.target.value)
                }
                required
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="totalKg"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <Package className="h-4 w-4 text-[#3E7C8A]" />
                Total Quantity (kg) <span className="text-red-500">*</span>
              </label>

              <input
                id="totalKg"
                type="number"
                min="1"
                step="1"
                value={form.totalKg}
                onChange={(event) =>
                  updateField("totalKg", event.target.value)
                }
                placeholder="e.g. 500"
                required
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="minOrderKg"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <Scale className="h-4 w-4 text-[#3E7C8A]" />
                Minimum Order (kg) <span className="text-red-500">*</span>
              </label>

              <input
                id="minOrderKg"
                type="number"
                min="1"
                step="1"
                value={form.minOrderKg}
                onChange={(event) =>
                  updateField("minOrderKg", event.target.value)
                }
                placeholder="e.g. 5"
                required
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="rounded-2xl border border-[#E5EFF2] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#203B59]">
              Pricing & Delivery
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Set your selling price and delivery charge.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pricePerKg"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <Wallet className="h-4 w-4 text-[#3E7C8A]" />
                Price per Kg (৳) <span className="text-red-500">*</span>
              </label>

              <input
                id="pricePerKg"
                type="number"
                min="0.01"
                step="0.01"
                value={form.pricePerKg}
                onChange={(event) =>
                  updateField("pricePerKg", event.target.value)
                }
                placeholder="e.g. 80"
                required
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="deliveryCharge"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263448]"
              >
                <Truck className="h-4 w-4 text-[#3E7C8A]" />
                Delivery Charge (৳)
              </label>

              <input
                id="deliveryCharge"
                type="number"
                min="0"
                step="0.01"
                value={form.deliveryCharge}
                onChange={(event) =>
                  updateField("deliveryCharge", event.target.value)
                }
                placeholder="e.g. 100"
                disabled={!isVerified}
                className="w-full rounded-xl border border-[#DCE5E8] bg-[#F8FAFA] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10 disabled:opacity-60"
              />

              <p className="mt-2 text-xs text-[#94A3B8]">
                Enter 0 if delivery is free.
              </p>
            </div>
          </div>

          {/* Estimated value */}
          <div className="mt-6 rounded-2xl bg-[#203B59] p-5 text-white">
            <p className="text-sm font-medium text-white/70">
              Estimated Batch Value
            </p>

            <p className="mt-2 text-3xl font-bold">
              ৳{estimatedTotal.toLocaleString("en-BD")}
            </p>

            <p className="mt-2 text-xs leading-5 text-white/60">
              Based on total quantity × price per kg + delivery charge.
              This is an estimate, not guaranteed revenue.
            </p>
          </div>
        </section>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/operator"
            className="rounded-xl border border-[#DCE5E8] bg-white px-6 py-3 text-center text-sm font-semibold text-[#64748B] transition hover:bg-[#F3F6F5]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              submitting ||
              loadingCrops ||
              !isVerified ||
              crops.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2BD55] px-7 py-3 text-sm font-bold text-[#203B59] transition hover:bg-[#E8AD3D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Creating Batch...
              </>
            ) : (
              <>
                <Sprout className="h-5 w-5" />
                Create Harvest Batch
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
