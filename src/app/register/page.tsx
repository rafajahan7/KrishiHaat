
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserRound, Sprout, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import PublicLayout from "@/components/shared/PublicLayout";

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola",
  "Bogura", "Brahmanbaria", "Chandpur", "Chattogram",
  "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka",
  "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur",
  "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari",
  "Khulna", "Kishoreganj", "Kurigram", "Kushtia",
  "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura",
  "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj",
  "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari",
  "Noakhali", "Pabna", "Panchagarh", "Patuakhali",
  "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur",
  "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
];

export default function RegisterPage() {
  const router = useRouter();

  const [accountType, setAccountType] = useState<"user" | "operator">("user");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const phone = String(formData.get("phone") || "").trim();
    const district = String(formData.get("district") || "");
    const farmName = String(formData.get("farmName") || "").trim();

    if (!name || !email || !password || !phone || !district) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      toast.error(
        "Password must have at least 6 characters, one uppercase and one lowercase letter."
      );
      return;
    }

    if (accountType === "operator" && !farmName) {
      toast.error("Please enter your farm or group name.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        phone,
        district,
        farmName: accountType === "operator" ? farmName : "",
        role: accountType,
      });

      if (error) {
        toast.error(error.message || "Registration failed. Please try again.");
        return;
      }

      toast.success("Your account has been created successfully!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout>
      <main className="min-h-screen bg-[#F3F6F5] px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#3E7C8A]">
              Join the harvest movement
            </p>

            <h1 className="font-serif text-4xl font-bold text-[#203B59]">
              Create your account
            </h1>

            <p className="mt-3 text-[#526477]">
              Connect directly with Bangladesh&apos;s farming communities.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE5E8] bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType("user")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 font-semibold transition ${
                  accountType === "user"
                    ? "border-[#203B59] bg-[#203B59] text-white"
                    : "border-[#DCE5E8] text-[#526477] hover:bg-[#F3F6F5]"
                }`}
              >
                <UserRound size={19} />
                Buyer
              </button>

              <button
                type="button"
                onClick={() => setAccountType("operator")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 font-semibold transition ${
                  accountType === "operator"
                    ? "border-[#203B59] bg-[#203B59] text-white"
                    : "border-[#DCE5E8] text-[#526477] hover:bg-[#F3F6F5]"
                }`}
              >
                <Sprout size={19} />
                Farmer / Operator
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263448]">
                  Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 outline-none transition focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263448]">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 outline-none transition focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263448]">
                  Password
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}"
                  title="At least 6 characters, including one uppercase and one lowercase letter."
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 outline-none transition focus:border-[#3E7C8A]"
                />
                <p className="mt-2 text-xs text-[#718096]">
                  At least 6 characters, including one uppercase and one lowercase letter.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263448]">
                  Phone Number
                </label>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="+880 1XXXXXXXXX"
                  className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 outline-none transition focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263448]">
                  District
                </label>
                <select
                  name="district"
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 outline-none focus:border-[#3E7C8A]"
                >
                  <option value="" disabled>
                    Select your district
                  </option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              {accountType === "operator" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263448]">
                    Farm / Group Name
                  </label>
                  <input
                    name="farmName"
                    type="text"
                    required
                    placeholder="Enter your farm or farmer group name"
                    className="w-full rounded-xl border border-[#DCE5E8] px-4 py-3 outline-none transition focus:border-[#3E7C8A]"
                  />
                  <p className="mt-2 text-xs text-[#718096]">
                    Operator accounts require admin verification before posting harvest batches.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F2BD55] px-5 py-3.5 font-bold text-[#203B59] transition hover:bg-[#E8AD3D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#718096]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#3E7C8A] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
