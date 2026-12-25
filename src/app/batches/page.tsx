
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Sprout,
  MapPin,
  CalendarDays,
  Weight,
  ArrowRight,
  Loader2,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import PublicLayout from "@/components/shared/PublicLayout";
import { API_URL } from "@/lib/api";

const ITEMS_PER_PAGE = 6;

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
  farmName: string;
};

type SortOption =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "harvest-asc";

function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Applied filters come from the URL.
  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const selectedDistrict = searchParams.get("district") || "";
  const sortBy = (searchParams.get("sort") || "newest") as SortOption;

  // Draft values are edited locally and applied when the form is submitted.
  const [search, setSearch] = useState(searchQuery);
  const [category, setCategory] = useState(selectedCategory);
  const [district, setDistrict] = useState(selectedDistrict);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const queryString = searchParams.toString();

  // Keep the input fields synchronized with URL changes.
  useEffect(() => {
    setSearch(searchQuery);
    setCategory(selectedCategory);
    setDistrict(selectedDistrict);
  }, [searchQuery, selectedCategory, selectedDistrict]);

  // Fetch filtered and sorted batches from the backend.
  useEffect(() => {
    const controller = new AbortController();

    async function loadBatches() {
      try {
        setLoading(true);
        setError("");

        const endpoint = queryString
          ? `${API_URL}/batches?${queryString}`
          : `${API_URL}/batches`;

        const response = await fetch(endpoint, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load harvests.");
        }

        setBatches(result.data || []);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
          setBatches([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBatches();

    return () => {
      controller.abort();
    };
  }, [queryString]);

  // Reset pagination whenever the URL filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [queryString]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (category.trim()) {
      params.set("category", category.trim());
    }

    if (district.trim()) {
      params.set("district", district.trim());
    }

    if (sortBy !== "newest") {
      params.set("sort", sortBy);
    }

    const query = params.toString();

    router.push(query ? `/batches?${query}` : "/batches", {
      scroll: false,
    });
  };

  const handleSortChange = (value: SortOption) => {
    const params = new URLSearchParams(queryString);

    if (value === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    const query = params.toString();

    router.push(query ? `/batches?${query}` : "/batches", {
      scroll: false,
    });
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setDistrict("");
    setCurrentPage(1);

    router.push("/batches", { scroll: false });
  };

  const totalPages = Math.ceil(batches.length / ITEMS_PER_PAGE);

  // Pagination only: filtering and sorting are handled by MongoDB.
  const paginatedBatches = batches.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCategory) ||
    Boolean(selectedDistrict) ||
    sortBy !== "newest";

  return (
    <PublicLayout>
      <main className="min-h-screen bg-[#F3F6F5]">
        <section className="relative overflow-hidden bg-[#203B59] px-4 py-16 sm:px-6 lg:px-10">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-[#3E7C8A]/20 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wider text-[#F2BD55]">
              <Sprout size={18} />
              FROM BANGLADESH'S FARMS TO YOUR HOME
            </div>

            <h1 className="max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Discover the next
              <span className="text-[#F2BD55]"> fresh harvest.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              Explore upcoming harvests from verified farming operators.
              Choose your favorite crops and pre-order directly from the source.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 text-sm text-white/80">
              <span className="rounded-full border border-white/20 px-4 py-2">
                Farm-direct sourcing
              </span>
              <span className="rounded-full border border-white/20 px-4 py-2">
                District-wise harvests
              </span>
              <span className="rounded-full border border-white/20 px-4 py-2">
                Transparent pricing
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="mb-2 text-sm font-bold tracking-wider text-[#3E7C8A]">
                THE HARVEST COLLECTION
              </p>

              <h2 className="font-serif text-3xl font-bold text-[#203B59]">
                Available Harvests
              </h2>

              <p className="mt-2 text-sm text-[#718096]">
                Find fresh produce and support farming communities.
              </p>
            </div>

            <p className="text-sm font-semibold text-[#536477]">
              {loading
                ? "Loading harvests..."
                : `${batches.length} harvests found`}
            </p>
          </div>

          {/* Server-side search, filters and sorting */}
          <form onSubmit={applyFilters} className="mb-8">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by harvest title or crop name..."
                  className="w-full rounded-xl border border-[#DCE5E8] bg-white py-3.5 pl-12 pr-4 text-sm text-[#263448] outline-none transition focus:border-[#3E7C8A]"
                />
              </div>

              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filter by crop category (e.g. Fruit)"
                className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3.5 text-sm text-[#263448] outline-none transition focus:border-[#3E7C8A]"
              />

              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Filter by district (e.g. Rajshahi)"
                className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3.5 text-sm text-[#263448] outline-none transition focus:border-[#3E7C8A]"
              />

              <select
                value={sortBy}
                onChange={(e) =>
                  handleSortChange(e.target.value as SortOption)
                }
                className="w-full rounded-xl border border-[#DCE5E8] bg-white px-4 py-3.5 text-sm font-semibold text-[#263448] outline-none focus:border-[#3E7C8A]"
              >
                <option value="newest">Default: Newest Batches</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="harvest-asc">Harvest Date: Soonest</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-[#203B59] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A]"
              >
                <Search size={17} />
                Apply Filters
              </button>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters && !search && !category && !district}
                className="flex items-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-5 py-3 text-sm font-semibold text-[#536477] transition hover:bg-[#E5EFF2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={17} />
                Clear Filters
              </button>
            </div>
          </form>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2
                size={34}
                className="animate-spin text-[#3E7C8A]"
              />
            </div>
          ) : !error && batches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white px-5 py-16 text-center">
              <PackageSearch
                size={44}
                className="mx-auto mb-4 text-[#3E7C8A]"
              />

              <h3 className="font-serif text-2xl font-bold text-[#203B59]">
                No harvests found
              </h3>

              <p className="mt-2 text-sm text-[#718096]">
                Try another search or adjust your filters to discover available
                harvests.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3E7C8A]"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            !error && (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {paginatedBatches.map((batch) => {
                    const isSoldOut = batch.availableKg <= 0;

                    return (
                      <article
                        key={batch._id}
                        className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE5E8] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="relative h-52 overflow-hidden bg-[#E5EFF2]">
                          {batch.image ? (
                            <img
                              src={batch.image}
                              alt={batch.cropName}
                              className="h-full w-full object-cover transition duration-500 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Sprout
                                size={48}
                                className="text-[#3E7C8A]"
                              />
                            </div>
                          )}

                          <span className="absolute left-3 top-3 rounded-full bg-[#F2BD55] px-3 py-1.5 text-xs font-bold text-[#203B59]">
                            {batch.category}
                          </span>

                          {isSoldOut ? (
                            <span className="absolute bottom-3 right-3 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white">
                              Sold Out
                            </span>
                          ) : (
                            <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#203B59]">
                              {batch.availableKg} kg available
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#3E7C8A]">
                            {batch.cropName}
                          </p>

                          <h3 className="mt-2 font-serif text-xl font-bold text-[#203B59]">
                            {batch.title}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#718096]">
                            {batch.description}
                          </p>

                          <div className="mt-5 space-y-3 border-t border-[#E5EFF2] pt-4 text-sm text-[#536477]">
                            <div className="flex items-center gap-2">
                              <MapPin
                                size={16}
                                className="text-[#3E7C8A]"
                              />
                              {batch.district}
                              {batch.farmName && ` · ${batch.farmName}`}
                            </div>

                            <div className="flex items-center gap-2">
                              <CalendarDays
                                size={16}
                                className="text-[#3E7C8A]"
                              />
                              Harvest date: {batch.harvestDate}
                            </div>

                            <div className="flex items-center gap-2">
                              <Weight
                                size={16}
                                className="text-[#3E7C8A]"
                              />
                              Minimum order: {batch.minOrderKg} kg
                            </div>
                          </div>

                          <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#E5EFF2] pt-5">
                            <div>
                              <p className="text-xs text-[#718096]">
                                Price per kg
                              </p>

                              <p className="mt-1 text-2xl font-bold text-[#203B59]">
                                ৳{batch.pricePerKg}
                              </p>
                            </div>

                            <Link
                              href={`/batches/${batch._id}`}
                              className="flex items-center gap-2 rounded-xl bg-[#203B59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3E7C8A]"
                            >
                              View Harvest
                              <ArrowRight size={16} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage === 1}
                      className="flex items-center gap-1 rounded-xl border border-[#DCE5E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={17} />
                      Previous
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                          currentPage === page
                            ? "bg-[#203B59] text-white"
                            : "border border-[#DCE5E8] bg-white text-[#536477] hover:bg-[#E5EFF2]"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-1 rounded-xl border border-[#DCE5E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={17} />
                    </button>
                  </div>
                )}

                <p className="mt-4 text-center text-xs text-[#718096]">
                  Showing{" "}
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                  {" – "}
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    batches.length
                  )}
                  {" of "}
                  {batches.length} harvests
                </p>
              </>
            )
          )}
        </section>
      </main>
    </PublicLayout>
  );
}

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <PublicLayout>
          <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5]">
            <Loader2
              size={34}
              className="animate-spin text-[#3E7C8A]"
            />
          </div>
        </PublicLayout>
      }
    >
      <BatchesContent />
    </Suspense>
  );
}
