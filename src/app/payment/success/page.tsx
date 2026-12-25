
"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  ShoppingBag,
  AlertCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import PublicLayout from "@/components/shared/PublicLayout";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId");
  const status = searchParams.get("status");

  const isReview = status === "review";
  const isRefundPending = status === "sold_out_refund_pending";
  const isConfirmed =
    status === "confirmed" || status === "already_confirmed";

  useEffect(() => {
    if (isRefundPending) {
      toast.warning(
        "Your payment was validated, but your order was cancelled. A refund is pending."
      );
    } else if (isReview) {
      toast.info(
        "Your payment is under review. Please check your order status later."
      );
    } else if (isConfirmed) {
      toast.success("Your payment was successfully confirmed!");
    } else {
      toast.info(
        "Payment response received. Waiting for server-side verification."
      );
    }
  }, [isReview, isRefundPending, isConfirmed]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3F6F5] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
        {isRefundPending ? (
          <AlertCircle className="mx-auto h-16 w-16 text-amber-500" />
        ) : isReview ? (
          <Loader2 className="mx-auto h-16 w-16 text-amber-500" />
        ) : isConfirmed ? (
          <CheckCircle2 className="mx-auto h-16 w-16 text-[#3E7C8A]" />
        ) : (
          <Clock className="mx-auto h-16 w-16 text-[#3E7C8A]" />
        )}

        <h1 className="mt-6 text-2xl font-bold text-[#203B59]">
          {isRefundPending
            ? "Refund Pending"
            : isReview
              ? "Payment Under Review"
              : isConfirmed
                ? "Payment Successful!"
                : "Payment Response Received"}
        </h1>

        <p className="mt-3 leading-7 text-gray-600">
          {isRefundPending
            ? "Your payment was successfully validated, but unfortunately this harvest batch no longer has enough available stock. Your order has been cancelled, and your payment is marked for refund. Please check your order status for updates."
            : isReview
              ? "Your payment requires additional verification. Please check your order status later."
              : isConfirmed
                ? "Thank you! Your payment has been verified and your harvest order is confirmed."
                : "Thank you! Your payment response has been received. Your order status will reflect the result of server-side payment verification."}
        </p>

        {isRefundPending && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
            <p className="font-semibold text-amber-800">
              Refund status: Pending
            </p>
            <p className="mt-1 text-sm leading-6 text-amber-700">
              Your payment was received and validated. The order was not
              confirmed because sufficient stock was unavailable.
            </p>
          </div>
        )}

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

export default function PaymentSuccessPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5]">
            <Loader2 className="h-8 w-8 animate-spin text-[#3E7C8A]" />
          </div>
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </PublicLayout>
  );
}
