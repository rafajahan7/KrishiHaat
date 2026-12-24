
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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DFE7E9] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E5EFF2]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={batch.cropName}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#E5EFF2] to-[#F3F6F5]">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
              <Sprout size={34} className="text-[#3E7C8A]" />
            </div>
            <span className="text-xs font-semibold tracking-wide text-[#3E7C8A]">
              Fresh from the fields
            </span>
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#203B59]">
          {batch.cropName}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-1.5 text-xs text-[#718096]">
          <MapPin size={14} className="text-[#3E7C8A]" />
          {batch.district}, Bangladesh
        </div>

        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#203B59]">
          {batch.title}
        </h3>

        <p className="mt-2 text-xs text-[#718096]">
          By {batch.farmName}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#DFE7E9] py-4">
          <div>
            <p className="text-xs text-[#718096]">Harvest date</p>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#263448]">
              <CalendarDays size={15} className="text-[#3E7C8A]" />
              {new Date(batch.harvestDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
          </div>

          <div>
            <p className="text-xs text-[#718096]">Available</p>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#263448]">
              <Scale size={15} className="text-[#3E7C8A]" />
              {batch.availableKg.toLocaleString()} kg
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs text-[#718096]">Price per kg</p>
            <p className="mt-1 text-xl font-bold text-[#203B59]">
              ৳{batch.pricePerKg}
              <span className="text-xs font-normal text-[#718096]">
                {" "}/ kg
              </span>
            </p>
          </div>

          <Link
            href={`/batches/${batch._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#203B59] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3E7C8A]"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
