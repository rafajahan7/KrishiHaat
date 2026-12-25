"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import PublicLayout from "@/components/shared/PublicLayout";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  ShoppingBasket,
  LockKeyhole,
} from "lucide-react";
import Link from "next/link";

interface Batch {
  _id: string;
  title: string;
  cropName: string;
  image?: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  minOrderKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  farmName: string;
  status: string;
}

function OrderContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const batchId = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [quantityKg, setQuantityKg] = useState(5);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");

  const isLoggedIn = !!session?.user;
  const isBuyer = session?.user?.role === "user";

  const buyerName = session?.user?.name || "";
  const buyerEmail = session?.user?.email || "";

  useEffect(() => {
    if (!sessionLoading && !isLoggedIn) {
      const returnUrl = `/batches/${batchId}/order`;

      router.replace(
        `/login?callbackURL=${encodeURIComponent(returnUrl)}`
      );
    }
  }, [sessionLoading, isLoggedIn, batchId, router]);

  useEffect(() => {
    async function loadBatch() {
      try {
        const response = await fetch(
          `${API_URL}/batches/${batchId}`
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to load harvest.");
        }

        const loadedBatch: Batch = result.data;

        if (
          !loadedBatch.minOrderKg ||
          loadedBatch.availableKg === undefined ||
          loadedBatch.pricePerKg === undefined
        ) {
          throw new Error("Harvest information is incomplete.");
        }

        setBatch(loadedBatch);
        setQuantityKg(loadedBatch.minOrderKg);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    }

    if (batchId) loadBatch();
  }, [batchId]);

  const totalAmount = batch
    ? quantityKg * batch.pricePerKg + batch.deliveryCharge
    : 0;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting) return;

    setError("");

    if (!isLoggedIn) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(
          `/batches/${batchId}/order`
        )}`
      );
      return;
    }

    if (!isBuyer) {
      const message = "Only buyers can place orders.";
      setError(message);
      toast.error(message);
      return;
    }

    if (!batch) return;

    if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg) {
      const message = `Minimum order is ${batch.minOrderKg} kg.`;
      setError(message);
      toast.error(message);
      return;
    }

    if (quantityKg > batch.availableKg) {
      const message = `Only ${batch.availableKg} kg is available.`;
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Your session has expired. Please log in again.");

        router.push(
          `/login?callbackURL=${encodeURIComponent(
            `/batches/${batchId}/order`
          )}`
        );
        return;
      }

      // Step 1: Create the pending order.
      const orderResponse = await fetch(
        `${API_URL}/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            batchId,
            quantityKg,
            buyerPhone,
            deliveryAddress,
            deliveryDistrict,
          }),
        }
      );

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok || !orderResult.success) {
        throw new Error(
          orderResult.message || "Failed to create order."
        );
      }

      const createdOrder =
        orderResult.order ??
        orderResult.data?.order ??
        orderResult.data ??
        orderResult;

      const orderId =
        createdOrder?._id ??
        createdOrder?.orderId ??
        orderResult.orderId;

      if (!orderId) {
        throw new Error(
          "Order was created, but its ID was not returned by the server."
        );
      }

      // Step 2: Initialize SSLCommerz payment.
      const paymentResponse = await fetch(
        `${API_URL}/payments/initiate/${orderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(
          paymentResult.message || "Could not initialize payment."
        );
      }

      if (!paymentResult.gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }

      // Step 3: Redirect to SSLCommerz hosted checkout.
      toast.success("Order created! Redirecting to secure payment...");

      window.location.assign(paymentResult.gatewayUrl);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  if (sessionLoading || !isLoggedIn || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F6F5]">
        <Loader2 className="animate-spin text-[#3E7C8A]" size={32} />
      </div>
    );
  }

  if (!isBuyer) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3F6F5] px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <LockKeyhole className="mx-auto text-[#3E7C8A]" size={42} />

          <h1 className="mt-5 text-2xl font-bold text-[#203B59]">
            Buyer Access Only
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Only buyers can place orders. Your current account cannot
            pre-order harvests.
          </p>

          <Link
            href="/batches"
            className="mt-6 inline-block rounded-xl bg-[#203B59] px-6 py-3 text-sm font-semibold text-white"
          >
            Browse Harvests
          </Link>
        </div>
      </main>
    );
  }

  if (!batch) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Harvest not found</h1>
        <p className="mt-2 text-slate-500">{error}</p>
        <Link href="/batches" className="mt-5 inline-block underline">
          Browse harvests
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  if (
    batch.status !== "open" ||
    batch.availableKg <= 0 ||
    batch.harvestDate < today
  ) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">
          This harvest is unavailable
        </h1>
        <Link href="/batches" className="mt-5 inline-block underline">
          Browse other harvests
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-10 text-[#263448]">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/batches/${batchId}`}
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#3E7C8A]"
        >
          <ArrowLeft size={17} />
          Back to harvest
        </Link>

        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold">
              Pre-order your harvest
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Enter your quantity and delivery information.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Buyer name
                </label>
                <input
                  type="text"
                  value={buyerName}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-600 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Buyer email
                </label>
                <input
                  type="email"
                  value={buyerEmail}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-600 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone number
                </label>
                <input
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  required
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Delivery district
                </label>
                <input
                  value={deliveryDistrict}
                  onChange={(e) => setDeliveryDistrict(e.target.value)}
                  required
                  placeholder="Enter your district"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full delivery address
                </label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                  rows={3}
                  placeholder="House, road, area..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#3E7C8A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Quantity (kg)
                </label>
                <input
                  type="number"
                  min={batch.minOrderKg}
                  max={batch.availableKg}
                  step="1"
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#3E7C8A]"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Minimum {batch.minOrderKg} kg · {batch.availableKg} kg available
                </p>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#203B59] px-5 py-3.5 font-semibold text-white transition hover:bg-[#3E7C8A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <ShoppingBasket size={18} />
                )}
                {submitting ? "Creating order..." : "Continue to payment"}
              </button>
            </form>
          </section>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            {batch.image ? (
              <img
                src={batch.image}
                alt={batch.cropName}
                className="h-52 w-full rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-52 items-center justify-center rounded-xl bg-[#E5EFF2] text-slate-400">
                Harvest image
              </div>
            )}

            <h2 className="mt-5 text-xl font-bold">{batch.title}</h2>

            <p className="mt-1 text-sm text-slate-500">
              {batch.cropName} · {batch.district}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Farm: {batch.farmName || "Local farmer"}
            </p>

            <div className="my-5 border-t border-slate-100" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Price per kg</span>
                <span>৳{batch.pricePerKg}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Quantity</span>
                <span>{quantityKg} kg</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Delivery charge</span>
                <span>৳{batch.deliveryCharge}</span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-4 text-lg font-bold">
                <span>Total amount</span>
                <span className="text-[#203B59]">৳{totalAmount}</span>
              </div>
            </div>

            <p className="mt-5 rounded-xl bg-[#E5EFF2] p-3 text-xs leading-5 text-[#203B59]">
              Your order will only be confirmed after successful payment
              verification.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function OrderPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F6F5]">
            Loading order page...
          </div>
        }
      >
        <OrderContent />
      </Suspense>
    </PublicLayout>
  );
}