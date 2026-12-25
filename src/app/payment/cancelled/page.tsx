"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Ban, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import PublicLayout from "@/components/shared/PublicLayout";

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    toast.warning(
      "You cancelled the payment process. Your order has not been confirmed."
    );
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3F6F5] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
        <Ban className="mx-auto h-16 w-16 text-amber-500" />

        <h1 className="mt-6 text-2xl font-bold text-[#203B59]">
          Payment Cancelled
        </h1>

        <p className="mt-3 leading-7 text-gray-600">
          You cancelled the payment process. Your order has not
          been confirmed. You can check your current order status
          or try placing a payment again if the order is still eligible.
        </p>

        {orderId && (
          <div className="mt-6 rounded-xl bg-[#F3F6F5] p-4">
            <p className="text-sm text-gray-500">Order ID</p>
            <p className="mt-1 break-all font-semibold text-[#203B59]">
              {orderId}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/my-orders"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white transition hover:bg-[#2d5275]"
          >
            <ShoppingBag size={18} />
            View My Orders
          </Link>

          <Link
            href="/batches"
            className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Browse Harvests
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCancelledPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5]">
            <Loader2 className="h-8 w-8 animate-spin text-[#3E7C8A]" />
          </div>
        }
      >
        <PaymentCancelledContent />
      </Suspense>
    </PublicLayout>
  );
}