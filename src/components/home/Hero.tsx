"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, MapPin, Sprout } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function Hero() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleSellHarvest = () => {
    if (isPending) return;

    // Not logged in
    if (!session?.user) {
      router.push("/register");
      return;
    }

    const user = session.user;

    // Admin
    if (user.role === "admin") {
      router.push("/dashboard/admin");
      return;
    }

    // Buyer
    if (user.role === "user") {
      toast.error(
        "Your account is registered as a Buyer. An Operator account is required to sell harvests."
      );
      return;
    }

    // Operator
    if (user.role === "operator") {
      if (!user.isVerified) {
        toast.info(
          "Your Operator account is awaiting verification. You can create harvest batches after approval."
        );
        return;
      }

      router.push("/dashboard/operator/batches/new");
    }
  };

  return (
    <section
      className="relative overflow-hidden"
      style={{ backgroundColor: "var(--background)" }}
    >
      <div className="container grid min-h-[650px] items-center gap-12 py-16 lg:grid-cols-[1fr_1fr] lg:py-20">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative z-10"
        >
          <div
            className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
            }}
          >
            <Sprout size={16} style={{ color: "var(--secondary)" }} />
            <span
              className="text-xs font-semibold tracking-wide"
              style={{ color: "var(--secondary)" }}
            >
              FROM BANGLADESH'S FARMS TO YOUR HOME
            </span>
          </div>

          <h1
            className="heading-font max-w-[650px] text-[43px] leading-[1.13] tracking-tight sm:text-5xl lg:text-[62px]"
            style={{ color: "var(--foreground)" }}
          >
            Pre-order This Season's Harvest,
            <span style={{ color: "var(--secondary)" }}>
              {" "}Straight From the Farmer.
            </span>
          </h1>

          <p
            className="mt-7 max-w-[510px] text-[15px] leading-8 sm:text-base"
            style={{ color: "var(--muted)" }}
          >
            Discover seasonal produce from verified farmer groups across
            Bangladesh. Reserve your harvest early, pay securely, and enjoy
            fresher food with a more direct connection to the people who grow it.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/batches" className="btn-primary">
              Browse Harvests
              <ArrowRight size={17} />
            </Link>

            <button
              type="button"
              onClick={handleSellHarvest}
              disabled={isPending}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              Sell Your Harvest
            </button>
          </div>

          <div
            className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t pt-7"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center gap-2">
              <MapPin size={17} style={{ color: "var(--secondary)" }} />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>
                Harvests across Bangladesh
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Sprout size={17} style={{ color: "var(--secondary)" }} />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>
                Seasonal farm produce
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative mx-auto w-full max-w-[570px]"
        >
          <div
            className="relative aspect-[4/4.5] overflow-hidden rounded-[28px]"
            style={{ backgroundColor: "var(--surface-blue)" }}
          >
            <Image
              src="/images/hero-farm.jpg"
              alt="Fresh seasonal produce being harvested on a farm in Bangladesh"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#203B59]/35 via-transparent to-transparent" />
          </div>

          {/* Floating Information Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="absolute -bottom-5 -left-3 rounded-2xl border p-5 shadow-xl sm:-left-8"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
            }}
          >
            <p className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              A better way to buy
            </p>
            <p
              className="mt-1 text-lg font-bold"
              style={{ color: "var(--foreground)" }}
            >
              Farm to Home
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--secondary)" }}>
              Connected through every harvest
            </p>
          </motion.div>

          <div className="absolute -right-3 -top-4 -z-10 h-32 w-32 rounded-full bg-[#F2BD55]/35 blur-2xl" />
        </motion.div>
      </div>
    </section>
  );
}