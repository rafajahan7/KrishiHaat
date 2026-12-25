
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Scale,
  Sprout,
} from "lucide-react";

export interface Batch {
  _id: string;
  title: string;
  cropName: string;
  district: string;
  harvestDate: string;
  pricePerKg: number;
  availableKg: number;
  farmName: string;
  image?: string | null;
}

export default function BatchCard({ batch }: { batch: Batch }) {
  const imageUrl = batch.image?.trim();

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--surface)",
      }}
    >
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{ backgroundColor: "var(--surface-blue)" }}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={batch.cropName}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-3"
            style={{
              background:
                "linear-gradient(135deg, var(--surface-blue), var(--surface-secondary))",
            }}
          >
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full shadow-sm"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <Sprout size={34} style={{ color: "var(--secondary)" }} />
            </div>

            <span
              className="text-xs font-semibold tracking-wide"
              style={{ color: "var(--secondary)" }}
            >
              Fresh from the fields
            </span>
          </div>
        )}

        <span
          className="absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm"
          style={{
            backgroundColor: "var(--surface)",
            color: "var(--foreground)",
          }}
        >
          {batch.cropName}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div
          className="mb-3 flex items-center gap-1.5 text-xs"
          style={{ color: "var(--muted)" }}
        >
          <MapPin size={14} style={{ color: "var(--secondary)" }} />
          {batch.district}, Bangladesh
        </div>

        <h3
          className="line-clamp-2 text-lg font-bold leading-snug"
          style={{ color: "var(--foreground)" }}
        >
          {batch.title}
        </h3>

        <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
          By {batch.farmName}
        </p>

        <div
          className="mt-5 grid grid-cols-2 gap-3 border-y py-4"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Harvest date
            </p>

            <div
              className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              <CalendarDays size={15} style={{ color: "var(--secondary)" }} />

              {new Date(batch.harvestDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
          </div>

          <div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Available
            </p>

            <div
              className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              <Scale size={15} style={{ color: "var(--secondary)" }} />
              {batch.availableKg.toLocaleString()} kg
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Price per kg
            </p>

            <p
              className="mt-1 text-xl font-bold"
              style={{ color: "var(--foreground)" }}
            >
              ৳{batch.pricePerKg}
              <span
                className="text-xs font-normal"
                style={{ color: "var(--muted)" }}
              >
                {" "}/ kg
              </span>
            </p>
          </div>

          <Link
            href={`/batches/${batch._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition-colors"
            style={{ backgroundColor: "var(--surface-blue)" }}
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
