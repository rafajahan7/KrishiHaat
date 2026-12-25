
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

const ITEMS_PER_PAGE = 9;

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

type BatchResponse = {
  success: boolean;
  batches?: Batch[];
  data?: Batch[];
  count?: number;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  message?: string;
};

function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const selectedDistrict = searchParams.get("district") || "";
  const sortBy = (searchParams.get("sort") || "newest") as SortOption;

  const requestedPage = Number(searchParams.get("page")) || 1;
  const currentPage = Math.max(1, Math.floor(requestedPage));

  const [search, setSearch] = useState(searchQuery);
  const [category, setCategory] = useState(selectedCategory);
  const [district, setDistrict] = useState(selectedDistrict);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const queryString = searchParams.toString();

  useEffect(() => {
    setSearch(searchQuery);
    setCategory(selectedCategory);
    setDistrict(selectedDistrict);
  }, [searchQuery, selectedCategory, selectedDistrict]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBatches() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams(queryString);

        params.set("page", String(currentPage));
        params.set("limit", String(ITEMS_PER_PAGE));

        const response = await fetch(
          `${API_URL}/batches?${params.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: BatchResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load harvests."
          );
        }

        setBatches(result.batches || result.data || []);
        setTotal(Number(result.total ?? result.count ?? 0));
        setTotalPages(Number(result.totalPages ?? 0));
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
          setBatches([]);
          setTotal(0);
          setTotalPages(0);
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
  }, [queryString, currentPage]);

  const goToPage = (page: number) => {
    const safePage = Math.max(1, Math.min(totalPages, page));

    const params = new URLSearchParams(queryString);

    if (safePage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(safePage));
    }

    const query = params.toString();

    router.push(
      query ? `/batches?${query}` : "/batches",
      { scroll: false }
    );
  };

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

    router.push(
      query ? `/batches?${query}` : "/batches",
      { scroll: false }
    );
  };

  const handleSortChange = (value: SortOption) => {
    const params = new URLSearchParams(queryString);

    params.delete("page");

    if (value === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    const query = params.toString();

    router.push(
      query ? `/batches?${query}` : "/batches",
      { scroll: false }
    );
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setDistrict("");

    router.push("/batches", { scroll: false });
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCategory) ||
    Boolean(selectedDistrict) ||
    sortBy !== "newest";

  const startItem =
    total === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    total
  );

  return (
    <PublicLayout>
      <main
        className="min-h-screen"
        style={{ backgroundColor: "var(--background)" }}
      >
        {/* Hero */}
        <section
          className="relative overflow-hidden px-4 py-16 sm:px-6 lg:px-10"
          style={{
            backgroundColor: "var(--surface-blue)",
            color: "var(--foreground)",
          }}
        >
          <div
            className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px]"
            style={{ borderColor: "var(--border)", opacity: 0.45 }}
          />

          <div
            className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full blur-3xl"
            style={{
              backgroundColor: "var(--secondary)",
              opacity: 0.13,
            }}
          />

          <div className="relative mx-auto max-w-7xl">
            <div
              className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wider"
              style={{ color: "var(--secondary)" }}
            >
              <Sprout size={18} />
              FROM BANGLADESH'S FARMS TO YOUR HOME
            </div>

            <h1
              className="max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
              style={{ color: "var(--foreground)" }}
            >
              Discover the next
              <span style={{ color: "var(--secondary)" }}>
                {" "}fresh harvest.
              </span>
            </h1>

            <p
              className="mt-5 max-w-2xl text-sm leading-7 sm:text-base"
              style={{ color: "var(--muted)" }}
            >
              Explore upcoming harvests from verified farming operators.
              Choose your favorite crops and pre-order directly from the source.
            </p>

            <div
              className="mt-8 flex flex-wrap gap-3 text-sm"
              style={{ color: "var(--foreground)" }}
            >
              {[
                "Farm-direct sourcing",
                "District-wise harvests",
                "Transparent pricing",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border px-4 py-2"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Harvest collection */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p
                className="mb-2 text-sm font-bold tracking-wider"
                style={{ color: "var(--secondary)" }}
              >
                THE HARVEST COLLECTION
              </p>

              <h2
                className="font-serif text-3xl font-bold"
                style={{ color: "var(--foreground)" }}
              >
                Available Harvests
              </h2>

              <p
                className="mt-2 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Find fresh produce and support farming communities.
              </p>
            </div>

            <p
              className="text-sm font-semibold"
              style={{ color: "var(--secondary)" }}
            >
              {loading
                ? "Loading harvests..."
                : `${total} harvests found`}
            </p>
          </div>

          {/* Filters */}
          <form onSubmit={applyFilters} className="mb-8">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by harvest title or crop name..."
                  className="w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[var(--secondary)]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                    colorScheme: "light dark",
                  }}
                />
              </div>

              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filter by crop category (e.g. Fruit)"
                className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:border-[var(--secondary)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              />

              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Filter by district (e.g. Rajshahi)"
                className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:border-[var(--secondary)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              />

              <select
                value={sortBy}
                onChange={(e) =>
                  handleSortChange(e.target.value as SortOption)
                }
                className="w-full rounded-xl border px-4 py-3.5 text-sm font-semibold outline-none focus:border-[var(--secondary)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  colorScheme: "light dark",
                }}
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
                className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-85"
                style={{ backgroundColor: "var(--secondary)" }}
              >
                <Search size={17} />
                Apply Filters
              </button>

              <button
                type="button"
                onClick={clearFilters}
                disabled={
                  !hasActiveFilters &&
                  !search &&
                  !category &&
                  !district
                }
                className="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              >
                <X size={17} />
                Clear Filters
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-5 text-sm text-red-600 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2
                size={34}
                className="animate-spin"
                style={{ color: "var(--secondary)" }}
              />
            </div>
          ) : !error && batches.length === 0 ? (
            /* Empty state */
            <div
              className="rounded-2xl border border-dashed px-5 py-16 text-center"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <PackageSearch
                size={44}
                className="mx-auto mb-4"
                style={{ color: "var(--secondary)" }}
              />

              <h3
                className="font-serif text-2xl font-bold"
                style={{ color: "var(--foreground)" }}
              >
                No harvests found
              </h3>

              <p
                className="mt-2 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Try another search or adjust your filters to discover
                available harvests.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-85"
                style={{ backgroundColor: "var(--secondary)" }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            !error && (
              <>
                {/* Harvest cards */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {batches.map((batch) => {
                    const isSoldOut = batch.availableKg <= 0;

                    return (
                      <article
                        key={batch._id}
                        className="flex h-full flex-col overflow-hidden rounded-2xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <div
                          className="relative h-52 overflow-hidden"
                          style={{ backgroundColor: "var(--surface-blue)" }}
                        >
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
                                style={{ color: "var(--secondary)" }}
                              />
                            </div>
                          )}

                          <span
                            className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold"
                            style={{
                              backgroundColor: "var(--accent)",
                              color: "#203B59",
                            }}
                          >
                            {batch.category}
                          </span>

                          {isSoldOut ? (
                            <span className="absolute bottom-3 right-3 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white">
                              Sold Out
                            </span>
                          ) : (
                            <span
                              className="absolute bottom-3 right-3 rounded-full px-3 py-1.5 text-xs font-bold"
                              style={{
                                backgroundColor: "var(--surface)",
                                color: "var(--foreground)",
                              }}
                            >
                              {batch.availableKg} kg available
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <p
                            className="text-xs font-semibold uppercase tracking-wide"
                            style={{ color: "var(--secondary)" }}
                          >
                            {batch.cropName}
                          </p>

                          <h3
                            className="mt-2 font-serif text-xl font-bold"
                            style={{ color: "var(--foreground)" }}
                          >
                            {batch.title}
                          </h3>

                          <p
                            className="mt-2 line-clamp-2 text-sm leading-6"
                            style={{ color: "var(--muted)" }}
                          >
                            {batch.description}
                          </p>

                          <div
                            className="mt-5 space-y-3 border-t pt-4 text-sm"
                            style={{
                              borderColor: "var(--border)",
                              color: "var(--muted)",
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <MapPin
                                size={16}
                                style={{ color: "var(--secondary)" }}
                              />
                              {batch.district}
                              {batch.farmName && ` · ${batch.farmName}`}
                            </div>

                            <div className="flex items-center gap-2">
                              <CalendarDays
                                size={16}
                                style={{ color: "var(--secondary)" }}
                              />
                              Harvest date: {batch.harvestDate}
                            </div>

                            <div className="flex items-center gap-2">
                              <Weight
                                size={16}
                                style={{ color: "var(--secondary)" }}
                              />
                              Minimum order: {batch.minOrderKg} kg
                            </div>
                          </div>

                          <div
                            className="mt-auto flex items-end justify-between gap-3 border-t pt-5"
                            style={{ borderColor: "var(--border)" }}
                          >
                            <div>
                              <p
                                className="text-xs"
                                style={{ color: "var(--muted)" }}
                              >
                                Price per kg
                              </p>

                              <p
                                className="mt-1 text-2xl font-bold"
                                style={{ color: "var(--foreground)" }}
                              >
                                ৳{batch.pricePerKg}
                              </p>
                            </div>

                            <Link
                              href={`/batches/${batch._id}`}
                              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition hover:opacity-85"
                              style={{ backgroundColor: "var(--secondary)" }}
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

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="flex items-center gap-1 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        color: "var(--foreground)",
                      }}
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
                        onClick={() => goToPage(page)}
                        aria-current={
                          currentPage === page ? "page" : undefined
                        }
                        className="h-10 w-10 rounded-xl border text-sm font-bold transition"
                        style={
                          currentPage === page
                            ? {
                                backgroundColor: "var(--secondary)",
                                borderColor: "var(--secondary)",
                                color: "#FFFFFF",
                              }
                            : {
                                backgroundColor: "var(--surface)",
                                borderColor: "var(--border)",
                                color: "var(--foreground)",
                              }
                        }
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      className="flex items-center gap-1 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        color: "var(--foreground)",
                      }}
                    >
                      Next
                      <ChevronRight size={17} />
                    </button>
                  </div>
                )}

                <p
                  className="mt-4 text-center text-xs"
                  style={{ color: "var(--muted)" }}
                >
                  Showing {startItem}–{endItem} of {total} harvests
                  {" · "}Page {currentPage} of {Math.max(totalPages, 1)}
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
          <div
            className="flex min-h-screen items-center justify-center"
            style={{ backgroundColor: "var(--background)" }}
          >
            <Loader2
              size={34}
              className="animate-spin"
              style={{ color: "var(--secondary)" }}
            />
          </div>
        </PublicLayout>
      }
    >
      <BatchesContent />
    </Suspense>
  );
}
