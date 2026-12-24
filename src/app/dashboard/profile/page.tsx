
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Sprout,
  ShieldCheck,
  Clock,
  Loader2,
  Save,
  RefreshCw,
  Camera,
  Upload,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://krishihaat-server-8j7w.onrender.com/api";

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal",
  "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla",
  "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj",
  "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah",
  "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj",
  "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi", "Natore",
  "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari",
  "Rajshahi", "Rangamati", "Rangpur", "Satkhira",
  "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail", "Thakurgaon",
];

type ProfileForm = {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
};

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as ProfileUser | undefined;

  const [form, setForm] = useState<ProfileForm>({
    name: "",
    image: "",
    phone: "",
    district: "",
    address: "",
    farmName: "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name || "",
      image: user.image || "",
      phone: user.phone || "",
      district: user.district || "",
      address: user.address || "",
      farmName: user.farmName || "",
    });
  }, [user]);

  function handleChange(field: keyof ProfileForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Authentication failed. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/uploads/profile-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${data.token}`,
            "Content-Type": file.type,
          },
          body: file,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.imageUrl) {
        throw new Error(
          result.message || "Image upload failed."
        );
      }

      setForm((previous) => ({
        ...previous,
        image: result.imageUrl,
      }));

      setSuccess(
        "Photo uploaded successfully. Click Save Changes to apply it."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload profile photo."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setSuccess("");
    setError("");

    try {
      if (!form.name.trim()) {
        throw new Error("Please enter your name.");
      }

      if (user?.role === "operator" && !form.farmName.trim()) {
        throw new Error("Please enter your farm name.");
      }

      const { error: updateError } = await authClient.updateUser({
        name: form.name.trim(),
        image: form.image || null,
        phone: form.phone.trim(),
        district: form.district,
        address: form.address.trim(),
        ...(user?.role === "operator"
          ? { farmName: form.farmName.trim() }
          : {}),
      });

      if (updateError) {
        throw new Error(
          updateError.message || "Failed to update your profile."
        );
      }

      await authClient.getSession();

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    if (!user) return;

    setForm({
      name: user.name || "",
      image: user.image || "",
      phone: user.phone || "",
      district: user.district || "",
      address: user.address || "",
      farmName: user.farmName || "",
    });

    setError("");
    setSuccess("");
  }

  if (isPending) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Loader2 className="animate-spin text-[#3E7C8A]" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-[#DCE5E8] bg-white p-8 text-center">
        <UserRound className="mx-auto mb-3 text-[#3E7C8A]" size={35} />
        <p className="font-semibold text-[#203B59]">
          Please log in to view your profile.
        </p>
      </div>
    );
  }

  const roleLabel =
    user.role === "user"
      ? "Buyer"
      : user.role === "operator"
        ? "Farmer Operator"
        : "Administrator";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-wide text-[#3E7C8A]">
          <UserRound size={17} />
          ACCOUNT SETTINGS
        </div>

        <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#718096]">
          Manage your personal information and account details.
        </p>
      </div>

      {/* Profile Summary */}
      <section className="overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-r from-[#203B59] to-[#3E7C8A]" />

        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
              {form.image ? (
                <img
                  src={form.image}
                  alt={form.name || "Profile photo"}
                  className="h-20 w-20 shrink-0 rounded-2xl border-4 border-white bg-white object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#E5EFF2] text-[#203B59] shadow-sm">
                  <UserRound size={32} />
                </div>
              )}

              <div className="pt-1 sm:pt-11">
                <h2 className="break-words text-xl font-bold leading-tight text-[#203B59]">
                  {form.name || user.name}
                </h2>

                <p className="mt-1 text-sm text-[#718096]">
                  {roleLabel}
                </p>
              </div>
            </div>

            <span className="w-fit rounded-full bg-[#E5EFF2] px-4 py-2 text-xs font-semibold text-[#203B59] sm:mt-11">
              {roleLabel}
            </span>
          </div>

          {/* Operator Verification */}
          {user.role === "operator" && (
            <div
              className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${
                user.isVerified
                  ? "border-green-200 bg-green-50"
                  : "border-amber-200 bg-amber-50"
              }`}
            >
              {user.isVerified ? (
                <ShieldCheck size={21} className="shrink-0 text-green-600" />
              ) : (
                <Clock size={21} className="shrink-0 text-amber-600" />
              )}

              <div>
                <p
                  className={`text-sm font-semibold ${
                    user.isVerified ? "text-green-800" : "text-amber-800"
                  }`}
                >
                  {user.isVerified
                    ? "Your operator account is verified"
                    : "Verification pending"}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    user.isVerified ? "text-green-700" : "text-amber-700"
                  }`}
                >
                  {user.isVerified
                    ? "You can create and manage harvest batches."
                    : "An administrator must verify your account before you can create harvest batches."}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Personal Information Form */}
      <section className="rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="font-serif text-2xl font-bold text-[#203B59]">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-[#718096]">
            Update the information associated with your account.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Profile Photo */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-[#263448]">
              Profile Photo
            </label>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {form.image ? (
                <img
                  src={form.image}
                  alt="Profile preview"
                  className="h-24 w-24 rounded-2xl border border-[#DCE5E8] object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#DCE5E8] bg-[#E5EFF2] text-[#203B59]">
                  <UserRound size={38} />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <label
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A] ${
                    uploading ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {uploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Upload size={17} />
                  )}

                  {uploading ? "Uploading..." : "Choose Photo"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploading || saving}
                    className="hidden"
                  />
                </label>

                {form.image && (
                  <button
                    type="button"
                    disabled={uploading || saving}
                    onClick={() => handleChange("image", "")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5E8] px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <X size={16} />
                    Remove
                  </button>
                )}
              </div>
            </div>

            <p className="mt-3 text-xs text-[#A0AAB5]">
              JPG, PNG, or WebP. Maximum size: 5 MB.
            </p>
          </div>

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Full Name
            </label>

            <div className="relative">
              <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]" />

              <input
                required
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[#DCE5E8] bg-white py-3 pl-11 pr-4 text-sm text-[#263448] outline-none transition placeholder:text-[#A0AAB5] focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Email Address
            </label>

            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]" />

              <input
                disabled
                value={user.email}
                className="w-full cursor-not-allowed rounded-xl border border-[#DCE5E8] bg-[#F3F6F5] py-3 pl-11 pr-4 text-sm text-[#718096]"
              />
            </div>

            <p className="mt-1 text-xs text-[#A0AAB5]">
              Email address cannot be changed here.
            </p>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Account Role
            </label>

            <input
              disabled
              value={roleLabel}
              className="w-full cursor-not-allowed rounded-xl border border-[#DCE5E8] bg-[#F3F6F5] px-4 py-3 text-sm text-[#718096]"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Phone Number
            </label>

            <div className="relative">
              <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]" />

              <input
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Enter your phone number"
                className="w-full rounded-xl border border-[#DCE5E8] bg-white py-3 pl-11 pr-4 text-sm text-[#263448] outline-none transition placeholder:text-[#A0AAB5] focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10"
              />
            </div>
          </div>

          {/* Farm Name */}
          {user.role === "operator" && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263448]">
                Farm Name
              </label>

              <div className="relative">
                <Sprout size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]" />

                <input
                  required
                  value={form.farmName}
                  onChange={(e) => handleChange("farmName", e.target.value)}
                  placeholder="Enter your farm name"
                  className="w-full rounded-xl border border-[#DCE5E8] bg-white py-3 pl-11 pr-4 text-sm text-[#263448] outline-none transition placeholder:text-[#A0AAB5] focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10"
                />
              </div>
            </div>
          )}

          {/* District */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              District
            </label>

            <div className="relative">
              <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]" />

              <select
                value={form.district}
                onChange={(e) => handleChange("district", e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#DCE5E8] bg-white py-3 pl-11 pr-4 text-sm text-[#263448] outline-none transition focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10"
              >
                <option value="">Select your district</option>

                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#263448]">
              Full Address
            </label>

            <textarea
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
              rows={3}
              placeholder="Enter your full address"
              className="w-full resize-none rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm text-[#263448] outline-none transition placeholder:text-[#A0AAB5] focus:border-[#3E7C8A] focus:ring-2 focus:ring-[#3E7C8A]/10"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 border-t border-[#E5EFF2] pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#3E7C8A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              disabled={saving || uploading}
              onClick={resetForm}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-6 py-3 font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Reset
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
