
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  Sprout,
  Loader2,
  ArrowLeft,
  PackagePlus,
} from "lucide-react";

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api";

type Crop = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season: string;
};

const initialForm = {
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

export default function CreateBatchPage() {
  const router = useRouter();

  const [crops, setCrops] = useState<Crop[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [today, setToday] = useState("");

  async function getToken() {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Please log in again.");
    }

    return data.token;
  }

  useEffect(() => {
    const currentDate = new Date();

    const formattedDate = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(formattedDate);
  }, []);

  useEffect(() => {
    async function loadCrops() {
      try {
        const response = await fetch(`${API_URL}/crops`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load crops.");
        }

        setCrops(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load crops."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCrops();
  }, []);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/batches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create batch.");
      }

      setMessage("Your harvest batch has been published successfully!");
      setForm(initialForm);

      setTimeout(() => {
        router.push("/operator/batches");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A] hover:text-[#203B59]"
        >
          <ArrowLeft size={17} />
          Go Back
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-[#3E7C8A]">
            <Sprout size={18} />
            OPERATOR DASHBOARD
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Publish Your Harvest
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718096]">
            Tell buyers about your upcoming harvest. Add the crop,
            quantity, harvest date, and pricing to publish your batch.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm sm:p-8">
          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 className="animate-spin text-[#3E7C8A]" size={30} />
            </div>
          ) : crops.length === 0 ? (
            <div className="py-12 text-center">
              <Sprout
                size={40}
                className="mx-auto mb-4 text-[#3E7C8A]"
              />
              <h2 className="font-serif text-xl font-bold text-[#203B59]">
                No active crops available
              </h2>
              <p className="mt-2 text-sm text-[#718096]">
                Please wait until an admin adds or activates crops in the catalog.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="mb-5 flex items-center gap-2 font-serif text-xl font-bold text-[#203B59]">
                  <PackagePlus size={21} />
                  Harvest Information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Select Crop
                    </label>
                    <select
                      name="cropId"
                      value={form.cropId}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    >
                      <option value="">Choose an active crop</option>
                      {crops.map((crop) => (
                        <option key={crop._id} value={crop._id}>
                          {crop.name} — {crop.category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Batch Title
                    </label>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Fresh Himsagar Mango Harvest"
                      required
                      maxLength={100}
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Describe your upcoming harvest..."
                      rows={4}
                      required
                      maxLength={1000}
                      className="w-full resize-none rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Harvest Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      name="image"
                      value={form.image}
                      onChange={handleChange}
                      placeholder="https://example.com/harvest.jpg"
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Harvest Date
                    </label>
                    <input
                      type="date"
                      name="harvestDate"
                      value={form.harvestDate}
                      onChange={handleChange}
                      min={today}
                      required
                      className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Total Harvest (kg)
                    </label>
                    <input
                      type="number"
                      name="totalKg"
                      value={form.totalKg}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      required
                      placeholder="e.g. 500"
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E5EFF2] pt-6">
                <h2 className="mb-5 font-serif text-xl font-bold text-[#203B59]">
                  Pricing & Order Details
                </h2>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Price per kg (৳)
                    </label>
                    <input
                      type="number"
                      name="pricePerKg"
                      value={form.pricePerKg}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      required
                      placeholder="e.g. 80"
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Minimum Order (kg)
                    </label>
                    <input
                      type="number"
                      name="minOrderKg"
                      value={form.minOrderKg}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      required
                      placeholder="e.g. 5"
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263448]">
                      Delivery Charge (৳)
                    </label>
                    <input
                      type="number"
                      name="deliveryCharge"
                      value={form.deliveryCharge}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                      placeholder="e.g. 100"
                      className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#E5EFF2] p-4 text-sm leading-6 text-[#203B59]">
                <strong>Important:</strong> Your district and farm name will
                be taken automatically from your verified operator profile.
                Available quantity will initially equal your total harvest.
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#203B59] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#3E7C8A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <PackagePlus size={19} />
                )}
                {saving ? "Publishing Harvest..." : "Publish Harvest Batch"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
