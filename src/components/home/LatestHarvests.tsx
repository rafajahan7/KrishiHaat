
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import BatchCard, { type Batch } from "./BatchCard";
import { API_URL } from "@/lib/api";

export default function LatestHarvests() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchLatestBatches() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/batches`, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load latest harvests."
          );
        }

        setBatches((result.data || []).slice(0, 6));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading harvests."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchLatestBatches();

    return () => controller.abort();
  }, []);

  return (
    <section
      className="section-padding"
      style={{ backgroundColor: "var(--background)" }}
    >
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <span
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--secondary)" }}
            >
              Fresh from the fields
            </span>

            <h2 className="section-heading mt-3">
              Explore Upcoming Harvests
            </h2>

            <p className="section-description mt-4">
              Discover what's growing across Bangladesh and reserve your share
              before the harvest reaches the market.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex items-center gap-2 text-sm font-bold transition-colors"
            style={{ color: "var(--primary)" }}
          >
            Explore All Harvests
            <ArrowRight size={17} />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div
              className="flex items-center gap-3"
              style={{ color: "var(--secondary)" }}
            >
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-sm font-medium">
                Loading latest harvests...
              </span>
            </div>
          </div>
        ) : error ? (
          <div
            className="rounded-xl border px-6 py-10 text-center"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
            }}
          >
            <p className="text-sm font-medium text-red-500">{error}</p>
          </div>
        ) : batches.length === 0 ? (
          <div
            className="rounded-xl border border-dashed px-6 py-12 text-center"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
            }}
          >
            <p
              className="font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              No upcoming harvests available yet.
            </p>
            <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
              Please check back soon for fresh harvest opportunities.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <motion.div
                key={batch._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
