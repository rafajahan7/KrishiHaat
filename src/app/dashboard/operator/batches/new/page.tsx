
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
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";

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

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)] focus:ring-2 focus:ring-[var(--secondary)]/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-semibold text-[var(--foreground)]";

const sectionClass =
  "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8";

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

  const [quality, setQuality] = useState("");
  const [keywords, setKeywords] = useState("");
  const [generatingDescription, setGeneratingDescription] =
    useState(false);
  const [aiError, setAiError] = useState("");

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

  useEffect(() => {
    if (isPending || !session || session.user.role !== "operator") {
      return;
    }

    const controller = new AbortController();

    const fetchCrops = async () => {
      try {
        setLoadingCrops(true);
        setError("");

        const response = await fetch(`${API_URL}/crops`, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load crops.");
        }

        setCrops(result.data || []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        const message =
          err instanceof Error
            ? err.message
            : "Unable to load available crops.";

        setError(message);
        toast.error(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoadingCrops(false);
        }
      }
    };

    fetchCrops();

    return () => controller.abort();
  }, [session, isPending]);

  const selectedCrop = crops.find(
    (crop) => crop._id === form.cropId
  );

  const updateField = (field: keyof BatchForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Generate a description using the backend Gemini API.
  const handleGenerateDescription = async () => {
    setAiError("");
    setError("");
    setSuccess("");

    if (generatingDescription) return;

    if (!isVerified) {
      const message = "Your operator account must be verified first.";
      setAiError(message);
      toast.error(message);
      return;
    }

    if (!form.cropId || !selectedCrop) {
      const message = "Please select a crop first.";
      setAiError(message);
      toast.error(message);
      return;
    }

    const district = session?.user?.district?.trim();

    if (!district) {
      const message =
        "Your registered district is missing. Please update your operator profile.";
      setAiError(message);
      toast.error(message);
      return;
    }

    if (!quality.trim()) {
      const message =
        "Please provide some quality details about your harvest.";
      setAiError(message);
      toast.error(message);
      return;
    }

    if (quality.trim().length > 500) {
      const message = "Quality details must not exceed 500 characters.";
      setAiError(message);
      toast.error(message);
      return;
    }

    if (keywords.trim().length > 300) {
      const message = "Keywords must not exceed 300 characters.";
      setAiError(message);
      toast.error(message);
      return;
    }

    try {
      setGeneratingDescription(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/ai/generate-description`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({
            cropId: form.cropId,
            district,
            quality: quality.trim(),
            keywords: keywords.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to generate the description."
        );
      }

      const generatedDescription = result.data?.description;

      if (
        typeof generatedDescription !== "string" ||
        !generatedDescription.trim()
      ) {
        throw new Error(
          "The AI service returned an empty description. Please try again."
        );
      }

      setForm((previous) => ({
        ...previous,
        description: generatedDescription.trim(),
      }));

      toast.success("AI description generated successfully.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to generate a description. Please try again.";

      setAiError(message);
      toast.error(message);
    } finally {
      setGeneratingDescription(false);
    }
  };

  const estimatedTotal =
    Number(form.totalKg) > 0 &&
    Number(form.pricePerKg) > 0
      ? Number(form.totalKg) * Number(form.pricePerKg) +
        Number(form.deliveryCharge || 0)
      : 0;

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    if (!isVerified) {
      const message =
        "Your operator account must be verified before creating a batch.";
      setError(message);
      toast.error(message);
      return;
    }

    if (!form.cropId) {
      const message = "Please select a crop.";
      setError(message);
      toast.error(message);
      return;
    }

    if (
      !Number.isInteger(Number(form.totalKg)) ||
      Number(form.totalKg) <= 0
    ) {
      const message = "Total quantity must be a positive whole number.";
      setError(message);
      toast.error(message);
      return;
    }

    if (
      !Number.isInteger(Number(form.minOrderKg)) ||
      Number(form.minOrderKg) <= 0
    ) {
      const message = "Minimum order must be a positive whole number.";
      setError(message);
      toast.error(message);
      return;
    }

    if (Number(form.minOrderKg) > Number(form.totalKg)) {
      const message = "Minimum order cannot exceed total quantity.";
      setError(message);
      toast.error(message);
      return;
    }

    if (
      !Number.isFinite(Number(form.pricePerKg)) ||
      Number(form.pricePerKg) <= 0
    ) {
      const message = "Price per kg must be greater than zero.";
      setError(message);
      toast.error(message);
      return;
    }

    if (
      !Number.isFinite(Number(form.deliveryCharge)) ||
      Number(form.deliveryCharge) < 0
    ) {
      const message = "Delivery charge cannot be negative.";
      setError(message);
      toast.error(message);
      return;
    }

    const currentDate = new Date();

    const todayString = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    if (!form.harvestDate || form.harvestDate < todayString) {
      const message = "Please select today or a future harvest date.";
      setError(message);
      toast.error(message);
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
      toast.success("Harvest batch created successfully!");

      setForm(initialForm);

      setTimeout(() => {
        router.push("/dashboard/operator");
        router.refresh();
      }, 1500);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the batch.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--secondary)]" />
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
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--secondary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[var(--surface-blue)] p-3">
            <Sprout className="h-7 w-7 text-[var(--secondary)]" />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--secondary)]">
              Operator Workspace
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[var(--foreground)]">
              Add Harvest Batch
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
          Share your upcoming harvest with buyers. Provide accurate
          crop, harvest, quantity, and pricing information.
        </p>
      </div>

      {/* Verification notice */}
      {!isVerified && (
        <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h2 className="font-semibold text-[var(--foreground)]">
              Verification Required
            </h2>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
              Your account is waiting for admin verification.
              You cannot create harvest batches until your account
              has been verified.
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Crop Information */}
        <section className={sectionClass}>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Crop Information
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Select the crop you are planning to harvest.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="cropId" className={labelClass}>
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

                  setAiError("");
                }}
                disabled={loadingCrops || !isVerified}
                required
                className={inputClass}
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
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  No active crops are available. Please contact the admin.
                </p>
              )}
            </div>

            {selectedCrop && (
              <div className="flex items-center gap-4 rounded-xl bg-[var(--surface-secondary)] p-4">
                {selectedCrop.image ? (
                  <img
                    src={selectedCrop.image}
                    alt={selectedCrop.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[var(--surface-blue)]">
                    <Sprout className="h-7 w-7 text-[var(--secondary)]" />
                  </div>
                )}

                <div>
                  <p className="font-semibold text-[var(--foreground)]">
                    {selectedCrop.name}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {selectedCrop.category}
                    {selectedCrop.season
                      ? ` · ${selectedCrop.season}`
                      : ""}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="title" className={labelClass}>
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
                className={inputClass}
              />
            </div>

            {/* AI Description Generator */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[var(--surface-blue)] p-2.5">
                  <Sparkles className="h-5 w-5 text-[var(--secondary)]" />
                </div>

                <div>
                  <h3 className="font-bold text-[var(--foreground)]">
                    AI Batch Description Writer
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    Let KrishiHaat AI create a professional harvest
                    description using your selected crop and details.
                    You can edit the generated description afterward.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="quality" className={labelClass}>
                    Harvest Quality Details
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <textarea
                    id="quality"
                    value={quality}
                    onChange={(event) => {
                      setQuality(event.target.value);
                      setAiError("");
                    }}
                    placeholder="Describe your actual harvest quality, freshness, ripeness, appearance, or other relevant details..."
                    rows={3}
                    maxLength={500}
                    disabled={!isVerified || generatingDescription}
                    className={`${inputClass} resize-y`}
                  />

                  <p className="mt-1 text-right text-xs text-[var(--muted)]">
                    {quality.length}/500
                  </p>
                </div>

                <div>
                  <label htmlFor="keywords" className={labelClass}>
                    Additional Keywords
                    <span className="ml-1 font-normal text-[var(--muted)]">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id="keywords"
                    type="text"
                    value={keywords}
                    onChange={(event) => {
                      setKeywords(event.target.value);
                      setAiError("");
                    }}
                    placeholder="e.g. Sweet, juicy, seasonal harvest"
                    maxLength={300}
                    disabled={!isVerified || generatingDescription}
                    className={inputClass}
                  />

                  <p className="mt-1 text-right text-xs text-[var(--muted)]">
                    {keywords.length}/300
                  </p>
                </div>

                {aiError && (
                  <div
                    role="alert"
                    className="flex gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p>{aiError}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={
                    !isVerified ||
                    !form.cropId ||
                    !quality.trim() ||
                    generatingDescription
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2B526F] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {generatingDescription ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Description...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate with AI
                    </>
                  )}
                </button>

                <p className="text-xs leading-5 text-[var(--muted)]">
                  AI-generated content may need corrections. Always
                  review the description to ensure it accurately
                  represents your harvest. Availability may depend
                  on Gemini API usage limits.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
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
                className={`${inputClass} resize-y`}
              />
              <p className="mt-1 text-right text-xs text-[var(--muted)]">
                {form.description.length}/1000
              </p>
            </div>

            <div>
              <label
                htmlFor="image"
                className={`${labelClass} flex items-center gap-2`}
              >
                <ImagePlus className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[var(--muted)]">
                Optional. If left empty, the selected crop's image will be used.
              </p>
            </div>
          </div>
        </section>

        {/* Harvest Details */}
        <section className={sectionClass}>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Harvest Details
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Tell buyers when and how much you expect to harvest.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="harvestDate"
                className={`${labelClass} flex items-center gap-2`}
              >
                <CalendarDays className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="totalKg"
                className={`${labelClass} flex items-center gap-2`}
              >
                <Package className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="minOrderKg"
                className={`${labelClass} flex items-center gap-2`}
              >
                <Scale className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Pricing & Delivery */}
        <section className={sectionClass}>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Pricing & Delivery
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Set your selling price and delivery charge.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pricePerKg"
                className={`${labelClass} flex items-center gap-2`}
              >
                <Wallet className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="deliveryCharge"
                className={`${labelClass} flex items-center gap-2`}
              >
                <Truck className="h-4 w-4 text-[var(--secondary)]" />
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
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[var(--muted)]">
                Enter 0 if delivery is free.
              </p>
            </div>
          </div>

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

        {/* Form Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/operator"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-center text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-secondary)]"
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
