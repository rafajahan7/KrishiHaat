"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BatchCard, { type Batch } from "./BatchCard";

const sampleBatches: Batch[] = [
  {
    _id: "mango-rajshahi",
    title: "Fresh Himsagar Mango Harvest",
    cropName: "Himsagar Mango",
    district: "Rajshahi",
    harvestDate: "2027-06-10",
    pricePerKg: 120,
    availableKg: 1850,
    farmName: "Padma Valley Farmers",
    image: "/images/mango.jpg",
  },
  {
    _id: "lychee-dinajpur",
    title: "Seasonal Sweet Lychee",
    cropName: "Lychee",
    district: "Dinajpur",
    harvestDate: "2027-05-25",
    pricePerKg: 95,
    availableKg: 900,
    farmName: "Northern Orchard Group",
    image: "/images/lychee.jpg",
  },
  {
    _id: "jackfruit-narsingdi",
    title: "Traditional Narsingdi Jackfruit",
    cropName: "Jackfruit",
    district: "Narsingdi",
    harvestDate: "2027-06-15",
    pricePerKg: 55,
    availableKg: 1200,
    farmName: "Green Valley Farmers",
    image: "/images/jackfruit.jpg",
  },
  {
    _id: "pineapple-madhupur",
    title: "Madhupur Sweet Pineapple",
    cropName: "Pineapple",
    district: "Tangail",
    harvestDate: "2027-07-05",
    pricePerKg: 65,
    availableKg: 1500,
    farmName: "Madhupur Harvest Collective",
    image: "/images/pineapple.jpg",
  },
  {
    _id: "banana-bogura",
    title: "Fresh Seasonal Banana",
    cropName: "Banana",
    district: "Bogura",
    harvestDate: "2027-05-30",
    pricePerKg: 45,
    availableKg: 750,
    farmName: "Bogura Farm Network",
    image: "/images/banana.jpg",
  },
  {
    _id: "watermelon-kushtia",
    title: "Summer Watermelon Harvest",
    cropName: "Watermelon",
    district: "Kushtia",
    harvestDate: "2027-04-20",
    pricePerKg: 38,
    availableKg: 2100,
    farmName: "Kushtia Field Collective",
    image: "/images/watermelon.jpg",
  },
];

export default function LatestHarvests() {
  return (
    <section className="section-padding bg-white">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#3E7C8A]">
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
            className="inline-flex items-center gap-2 text-sm font-bold text-[#203B59] transition-colors hover:text-[#3E7C8A]"
          >
            Explore All Harvests
            <ArrowRight size={17} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sampleBatches.map((batch, index) => (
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
      </div>
    </section>
  );
}