
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import PublicLayout from "@/components/shared/PublicLayout";
import {
  ArrowLeft,
  Sprout,
  MapPin,
  CalendarDays,
  Weight,
  Package,
  Truck,
  Loader2,
  ShoppingBasket,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

type Batch = {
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
  status: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

function BatchDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const batchId = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userRole = session?.user?.role;
  const isLoggedIn = !!session?.user;
  const isBuyer = isLoggedIn && userRole === "user";

  useEffect(() => {
    let cancelled = false;

    async function loadBatch() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/batches/${batchId}`);
        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Failed to load harvest details."
          );
        }

        if (!cancelled) {
          setBatch(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (batchId) loadBatch();

    return () => {
      cancelled = true;
    };
  }, [batchId]);

  if (loading || sessionLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <Loader2 size={36} className="animate-spin text-[var(--secondary)]" />
      </main>
    );
  }

  if (error || !batch) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 text-center">
        <Package size={48} className="mb-4 text-[var(--secondary)]" />

        <h1 className="font-serif text-3xl font-bold text-[var(--foreground)]">
          Harvest Not Found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">
          {error || "This harvest batch could not be found."}
        </p>

        <Link
          href="/batches"
          className="mt-6 rounded-xl bg-[var(--secondary)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Back to Harvests
        </Link>
      </main>
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const isPastHarvestDate = batch.harvestDate < today;
  const isSoldOut = batch.availableKg <= 0;

  const isAvailable =
    batch.status === "open" &&
    !isSoldOut &&
    !isPastHarvestDate;

  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);

  const availabilityPercentage =
    batch.totalKg > 0
      ? Math.min(
          100,
          Math.max(0, (batch.availableKg / batch.totalKg) * 100)
        )
      : 0;

  let unavailableReason = "Orders are currently unavailable.";

  if (isSoldOut) {
    unavailableReason = "This harvest is sold out.";
  } else if (isPastHarvestDate) {
    unavailableReason = "The harvest date has already passed.";
  } else if (batch.status !== "open") {
    unavailableReason = `This harvest is ${batch.status}. Pre-orders are closed.`;
  }

  function handlePreOrder() {
    if (!isLoggedIn) {
      const returnUrl = `/batches/${batchId}`;

      router.push(
        `/login?callbackURL=${encodeURIComponent(returnUrl)}`
      );

      return;
    }

    if (!isBuyer) return;

    router.push(`/batches/${batchId}/order`);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-10 text-[var(--foreground)] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/batches"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)] transition hover:opacity-75"
        >
          <ArrowLeft size={17} />
          Back to Harvests
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section>
            <div className="relative h-72 overflow-hidden rounded-2xl bg-[var(--surface-blue)] sm:h-[440px]">
              {batch.image ? (
                <img
                  src={batch.image}
                  alt={batch.cropName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Sprout size={70} className="text-[var(--secondary)]" />
                </div>
              )}

              <span className="absolute left-5 top-5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[#203B59]">
                {batch.category}
              </span>

              <span
                className={`absolute right-5 top-5 rounded-full px-4 py-2 text-xs font-bold ${
                  isSoldOut
                    ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                    : isAvailable
                      ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                }`}
              >
                {isSoldOut
                  ? "Sold Out"
                  : batch.status === "open"
                    ? isPastHarvestDate
                      ? "Harvest Date Passed"
                      : "Available"
                    : batch.status.charAt(0).toUpperCase() +
                      batch.status.slice(1)}
              </span>
            </div>

            <div className="mt-7">
              <p className="text-sm font-bold uppercase tracking-wider text-[var(--secondary)]">
                {batch.cropName}
              </p>

              <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-[var(--foreground)] sm:text-4xl">
                {batch.title}
              </h1>

              <p className="mt-5 whitespace-pre-line text-sm leading-8 text-[var(--muted)]">
                {batch.description}
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                Harvest Information
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-1 text-[var(--secondary)]" size={21} />
                  <div>
                    <p className="text-xs text-[var(--muted)]">Harvest Date</p>
                    <p className="mt-1 font-semibold text-[var(--foreground)]">
                      {batch.harvestDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 text-[var(--secondary)]" size={21} />
                  <div>
                    <p className="text-xs text-[var(--muted)]">Farm District</p>
                    <p className="mt-1 font-semibold text-[var(--foreground)]">
                      {batch.district}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Weight className="mt-1 text-[var(--secondary)]" size={21} />
                  <div>
                    <p className="text-xs text-[var(--muted)]">Total Harvest</p>
                    <p className="mt-1 font-semibold text-[var(--foreground)]">
                      {batch.totalKg} kg
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Package className="mt-1 text-[var(--secondary)]" size={21} />
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Available Quantity
                    </p>
                    <p className="mt-1 font-semibold text-[var(--foreground)]">
                      {batch.availableKg} kg
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                  Harvest Availability
                </h2>

                <span className="rounded-full bg-[var(--surface-blue)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)]">
                  {Math.round(availabilityPercentage)}% remaining
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-2xl font-bold text-[var(--foreground)]">
                    {batch.availableKg} kg
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Available to order
                  </p>
                </div>

                <p className="text-sm font-semibold text-[var(--muted)]">
                  Out of {batch.totalKg} kg
                </p>
              </div>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-[var(--surface-blue)]">
                <div
                  className="h-full rounded-full bg-[var(--secondary)] transition-all duration-500"
                  style={{ width: `${availabilityPercentage}%` }}
                />
              </div>

              <div className="mt-3 flex justify-between text-xs text-[var(--muted)]">
                <span>{soldKg} kg ordered</span>
                <span>{batch.totalKg} kg total</span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                Meet the Farmer
              </h2>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface-blue)]">
                  <Sprout size={27} className="text-[var(--secondary)]" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-[var(--foreground)]">
                      {batch.operatorName}
                    </p>

                    <CheckCircle2 size={16} className="text-[var(--secondary)]" />
                  </div>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {batch.farmName || "Farming Operator"}
                  </p>

                  <p className="mt-1 text-xs text-[var(--secondary)]">
                    {batch.district}, Bangladesh
                  </p>
                </div>
              </div>
            </div>
          </section>

          <aside>
            <div className="sticky top-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
              <p className="text-sm font-semibold text-[var(--muted)]">
                Harvest Price
              </p>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[var(--foreground)]">
                  ৳{batch.pricePerKg}
                </span>
                <span className="text-sm text-[var(--muted)]">/ kg</span>
              </div>

              <div className="my-6 space-y-4 border-y border-[var(--border)] py-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Minimum order</span>
                  <strong className="text-[var(--foreground)]">
                    {batch.minOrderKg} kg
                  </strong>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Delivery charge</span>
                  <strong className="text-[var(--foreground)]">
                    ৳{batch.deliveryCharge}
                  </strong>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Available harvest</span>
                  <strong className="text-[var(--foreground)]">
                    {batch.availableKg} kg
                  </strong>
                </div>
              </div>

              <div className="rounded-xl bg-[var(--surface-blue)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                  <Truck size={18} className="text-[var(--secondary)]" />
                  Direct from the farm
                </div>

                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  Pre-order this upcoming harvest and support local farming
                  communities.
                </p>
              </div>

              {!isAvailable ? (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
                  <div className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-300">
                    <AlertCircle size={18} />
                    Pre-orders unavailable
                  </div>

                  <p className="mt-2 text-xs leading-5 text-red-600 dark:text-red-300">
                    {unavailableReason}
                  </p>
                </div>
              ) : !isLoggedIn ? (
                <button
                  onClick={handlePreOrder}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--secondary)] px-5 py-4 text-sm font-bold text-white transition hover:opacity-90"
                >
                  <LockKeyhole size={18} />
                  Login to Pre-order
                </button>
              ) : isBuyer ? (
                <button
                  onClick={handlePreOrder}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--secondary)] px-5 py-4 text-sm font-bold text-white transition hover:opacity-90"
                >
                  <ShoppingBasket size={19} />
                  Pre-order Now
                </button>
              ) : (
                <div className="mt-6 rounded-xl border border-[var(--accent)] bg-[var(--surface-secondary)] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
                    <LockKeyhole size={18} />
                    Buyer Access Only
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                    Only buyers can place orders. Your current account
                    cannot pre-order harvests.
                  </p>
                </div>
              )}

              <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
                Final order amount will be calculated using your selected
                quantity and the delivery charge.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function BatchDetailsPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center bg-[var(--background)]">
            <Loader2 size={32} className="animate-spin text-[var(--secondary)]" />
          </div>
        }
      >
        <BatchDetailsContent />
      </Suspense>
    </PublicLayout>
  );
}
