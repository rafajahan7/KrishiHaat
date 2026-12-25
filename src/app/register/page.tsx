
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
      <main className="min-h-screen bg-[var(--background)] px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary)]">
              Join the harvest movement
            </p>

            <h1 className="font-serif text-4xl font-bold text-[var(--foreground)]">
              Create your account
            </h1>

            <p className="mt-3 text-[var(--muted)]">
              Connect directly with Bangladesh&apos;s farming communities.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-9">
            <div className="mb-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType("user")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 font-semibold transition ${
                  accountType === "user"
                    ? "border-[var(--secondary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] hover:bg-[var(--surface-blue)]"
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
                    ? "border-[var(--secondary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] hover:bg-[var(--surface-blue)]"
                }`}
              >
                <Sprout size={19} />
                Farmer / Operator
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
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
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
                />
                <p className="mt-2 text-xs text-[var(--muted)]">
                  At least 6 characters, including one uppercase and one lowercase letter.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  Phone Number
                </label>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="+880 1XXXXXXXXX"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  District
                </label>
                <select
                  name="district"
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none focus:border-[var(--secondary)]"
                  style={{ colorScheme: "light dark" }}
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
                  <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                    Farm / Group Name
                  </label>
                  <input
                    name="farmName"
                    type="text"
                    required
                    placeholder="Enter your farm or farmer group name"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
                  />
                  <p className="mt-2 text-xs text-[var(--muted)]">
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

            <p className="mt-6 text-center text-sm text-[var(--muted)]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[var(--secondary)] hover:underline"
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
