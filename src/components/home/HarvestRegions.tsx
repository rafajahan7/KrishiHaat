
"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

const regions = [
  {
    district: "Rajshahi",
    specialty: "Himsagar & Langra Mangoes",
    description:
      "Discover the famous mango orchards of northwestern Bangladesh.",
    image: "/images/region-rajshahi.jpg",
    number: "01",
  },
  {
    district: "Dinajpur",
    specialty: "Sweet Seasonal Lychees",
    description:
      "Explore seasonal fruit harvests from the northern countryside.",
    image: "/images/region-dinajpur.jpg",
    number: "02",
  },
  {
    district: "Tangail",
    specialty: "Madhupur Pineapples",
    description:
      "Find fresh pineapple harvests from the Madhupur agricultural region.",
    image: "/images/region-tangail.jpg",
    number: "03",
  },
  {
    district: "Kushtia",
    specialty: "Seasonal Field Produce",
    description:
      "Discover harvests grown across the fertile fields of Kushtia.",
    image: "/images/region-kushtia.jpg",
    number: "04",
  },
];

export default function HarvestRegions() {
  return (
    <section
      id="about"
      className="section-padding"
      style={{
        backgroundColor: "var(--surface)",
        color: "var(--foreground)",
      }}
    >
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: "var(--secondary)" }}
            >
              A country rich in harvests
            </span>

            <h2
              className="heading-font mt-4 text-4xl leading-tight sm:text-5xl"
              style={{ color: "var(--foreground)" }}
            >
              Every Region Has a Story to Grow.
            </h2>

            <p
              className="mt-5 max-w-xl text-sm leading-8"
              style={{ color: "var(--muted)" }}
            >
              From the mango orchards of Rajshahi to the pineapple gardens of
              Madhupur, discover the seasonal produce that makes Bangladesh
              special.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold transition-colors hover:opacity-75"
            style={{ color: "var(--secondary)" }}
          >
            Explore Harvests
            <ArrowUpRight size={18} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {regions.map((region, index) => (
            <motion.div
              key={region.district}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: index * 0.1 }}
              className="group relative h-[390px] overflow-hidden rounded-2xl"
              style={{ backgroundColor: "var(--surface-blue)" }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url(${region.image})` }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#142B43] via-[#142B43]/35 to-transparent" />

              <div className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/15 text-xs font-bold text-white backdrop-blur-sm">
                {region.number}
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[#F2BD55]">
                  <MapPin size={14} />
                  BANGLADESH
                </div>

                <h3 className="heading-font text-3xl text-white">
                  {region.district}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#F2BD55]">
                  {region.specialty}
                </p>

                <p className="mt-3 text-xs leading-6 text-white/75">
                  {region.description}
                </p>

                <Link
                  href="/batches"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-white transition-colors group-hover:text-[#F2BD55]"
                >
                  Discover harvests
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        <div
          className="mt-12 border-t pt-7 text-center"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Celebrating the farmers, fields, and seasonal abundance of
            Bangladesh.
          </p>
        </div>
      </div>
    </section>
  );
}
