"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  Sprout,
  Plus,
  Pencil,
  Power,
  Loader2,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

type Crop = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season: string;
  description: string;
  isActive: boolean;
};

const initialForm = {
  name: "",
  category: "Fruit",
  image: "",
  season: "",
  description: "",
};

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function getToken() {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Please log in again.");
    }

    return data.token;
  }

  async function loadCrops() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/crops/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load crops.");
      }

      setCrops(result.data || []);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCrops();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function startEditing(crop: Crop) {
    setEditingId(crop._id);

    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image || "",
      season: crop.season,
      description: crop.description,
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = await getToken();

      const url = editingId
        ? `${API_URL}/crops/${editingId}`
        : `${API_URL}/crops`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save crop.");
      }

      const successMessage = editingId
        ? "Crop updated successfully!"
        : "Crop created successfully!";

      setMessage(successMessage);
      toast.success(successMessage);

      setForm(initialForm);
      setEditingId(null);

      await loadCrops();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  function toggleCropStatus(crop: Crop) {
    setSelectedCrop(crop);
    setError("");
    setMessage("");
  }

  async function confirmStatusChange() {
    if (!selectedCrop || updatingId) return;

    const crop = selectedCrop;
    const action = crop.isActive ? "deactivate" : "activate";

    try {
      setUpdatingId(crop._id);
      setError("");
      setMessage("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/crops/${crop._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isActive: !crop.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update crop status."
        );
      }

      const successMessage = `${crop.name} ${
        action === "activate" ? "activated" : "deactivated"
      } successfully.`;

      setMessage(successMessage);
      toast.success(successMessage);

      setSelectedCrop(null);
      await loadCrops();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
            <Sprout size={17} />
            CROP MASTER
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Manage Crops
          </h1>

          <p className="mt-2 text-sm text-[#718096]">
            Add, update, and manage the crops available on KrishiHaat.
          </p>
        </div>

        <button
          onClick={loadCrops}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Feedback Messages */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Add / Edit Form */}
      <section className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#203B59]">
              {editingId ? "Edit Crop" : "Add New Crop"}
            </h2>

            <p className="mt-1 text-sm text-[#718096]">
              {editingId
                ? "Update the selected crop information."
                : "Add a crop to the KrishiHaat crop catalog."}
            </p>
          </div>

          {editingId && (
            <button
              onClick={cancelEditing}
              className="rounded-lg p-2 text-[#718096] transition hover:bg-[#E5EFF2]"
              aria-label="Cancel editing"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Crop Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Himsagar Mango"
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none transition focus:border-[#3E7C8A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              >
                <option>Fruit</option>
                <option>Vegetable</option>
                <option>Grain</option>
                <option>Spice</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Harvest Season
              </label>

              <input
                name="season"
                value={form.season}
                onChange={handleChange}
                placeholder="e.g. May - July"
                required
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Image URL
              </label>

              <input
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Write a short description of this crop..."
              rows={3}
              required
              className="w-full resize-none rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm outline-none focus:border-[#3E7C8A]"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : editingId ? (
                <Pencil size={17} />
              ) : (
                <Plus size={18} />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Crop"
                  : "Add Crop"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-xl border border-[#DCE5E8] px-5 py-3 text-sm font-semibold text-[#203B59] hover:bg-[#E5EFF2]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Crop Catalog */}
      <section>
        <div className="mb-5">
          <h2 className="font-serif text-2xl font-bold text-[#203B59]">
            Crop Catalog
          </h2>

          <p className="mt-1 text-sm text-[#718096]">
            {crops.length} crop{crops.length !== 1 ? "s" : ""} registered
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin text-[#3E7C8A]"
              size={30}
            />
          </div>
        ) : crops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white py-16 text-center">
            <Sprout
              className="mx-auto mb-3 text-[#3E7C8A]"
              size={35}
            />

            <p className="font-semibold text-[#203B59]">
              No crops found
            </p>

            <p className="mt-1 text-sm text-[#718096]">
              Add your first crop using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {crops.map((crop) => (
              <article
                key={crop._id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-44 bg-[#E5EFF2]">
                  {crop.image ? (
                    <img
                      src={crop.image}
                      alt={crop.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Sprout
                        size={42}
                        className="text-[#3E7C8A]"
                      />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      crop.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {crop.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E5EFF2] px-3 py-1 text-xs font-semibold text-[#3E7C8A]">
                      {crop.category}
                    </span>

                    <span className="text-xs text-[#718096]">
                      {crop.season}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#203B59]">
                    {crop.name}
                  </h3>

                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[#718096]">
                    {crop.description}
                  </p>

                  <div className="mt-5 flex gap-2 border-t border-[#E5EFF2] pt-4">
                    <button
                      onClick={() => startEditing(crop)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E5EFF2] px-3 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#D5E4E8]"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => toggleCropStatus(crop)}
                      disabled={updatingId === crop._id}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        crop.isActive
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-green-50 text-green-700 hover:bg-green-100"
                      }`}
                    >
                      {updatingId === crop._id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Power size={15} />
                      )}

                      {crop.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Status Confirmation Modal */}
      {selectedCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!updatingId) setSelectedCrop(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-confirmation-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5EFF2]">
                <Power size={23} className="text-[#3E7C8A]" />
              </div>

              <button
                onClick={() => setSelectedCrop(null)}
                disabled={!!updatingId}
                className="rounded-lg p-2 text-[#718096] transition hover:bg-[#E5EFF2] disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            <h3
              id="crop-confirmation-title"
              className="font-serif text-xl font-bold text-[#203B59]"
            >
              {selectedCrop.isActive ? "Deactivate Crop?" : "Activate Crop?"}
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#718096]">
              Are you sure you want to{" "}
              <span className="font-semibold text-[#203B59]">
                {selectedCrop.isActive ? "deactivate" : "activate"}{" "}
                {selectedCrop.name}
              </span>
              ?
              {selectedCrop.isActive
                ? " This crop will no longer be available for new harvest batches."
                : " This crop will become available for new harvest batches."}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setSelectedCrop(null)}
                disabled={!!updatingId}
                className="rounded-xl border border-[#DCE5E8] px-5 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmStatusChange}
                disabled={!!updatingId}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A] disabled:opacity-60"
              >
                {updatingId ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Power size={16} />
                )}

                {updatingId
                  ? "Updating..."
                  : selectedCrop.isActive
                    ? "Yes, Deactivate"
                    : "Yes, Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}