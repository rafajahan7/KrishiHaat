
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";
import {
  Users,
  Search,
  RefreshCw,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  UserRound,
  Sprout,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Clock,
  CalendarDays,
  Home,
  AlertCircle,
  X,
} from "lucide-react";

type User = {
  _id: string;
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
  image?: string;
};

type Filter = "all" | "user" | "operator" | "admin";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const loadUsers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError("");

        const { data, error: tokenError } = await authClient.token();

        if (signal?.aborted) return;

        if (tokenError || !data?.token) {
          throw new Error("Please log in again.");
        }

        const params = new URLSearchParams();

        if (filter !== "all") {
          params.set("role", filter);
        }

        if (search.trim()) {
          params.set("search", search.trim());
        }

        const response = await fetch(
          `${API_URL}/operators/users?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
            cache: "no-store",
            signal,
          }
        );

        const result = await response.json();

        if (signal?.aborted) return;

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load users.");
        }

        setUsers(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (
          signal?.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }

        const errorMessage =
          err instanceof Error ? err.message : "Something went wrong.";

        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [filter, search]
  );

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      loadUsers(controller.signal);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadUsers]);

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await loadUsers();
    } finally {
      setRefreshing(false);
    }
  }

  async function handleVerification() {
    if (!selectedUser || updatingId) return;

    const user = selectedUser;
    const nextStatus = !user.isVerified;

    try {
      setUpdatingId(user._id);
      setError("");
      setMessage("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/operators/verification/${user._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({
            isVerified: nextStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update operator verification."
        );
      }

      const successMessage =
        result.message ||
        `Operator ${nextStatus ? "verified" : "verification revoked"} successfully.`;

      setMessage(successMessage);
      toast.success(successMessage);

      setSelectedUser(null);

      await loadUsers();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalBuyers = users.filter(
    (user) => user.role === "user"
  ).length;

  const totalOperators = users.filter(
    (user) => user.role === "operator"
  ).length;

  const pendingOperators = users.filter(
    (user) =>
      user.role === "operator" && user.isVerified !== true
  ).length;

  const verifiedOperators = users.filter(
    (user) =>
      user.role === "operator" && user.isVerified === true
  ).length;

  function formatDate(date?: string) {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
            <Users size={17} />
            USER MANAGEMENT
          </div>

          <h1 className="text-3xl font-bold text-[#203B59] sm:text-4xl">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-[#718096]">
            View registered accounts and manage farmer operator verification.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center gap-2 font-semibold"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{message}</p>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Matching Accounts</p>
            <Users className="text-[#3E7C8A]" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {users.length}
          </p>

          <p className="mt-1 text-xs text-[#718096]">
            Accounts matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Buyers</p>
            <UserRound className="text-[#3E7C8A]" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totalBuyers}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Verified Operators</p>
            <ShieldCheck className="text-green-600" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {verifiedOperators}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Pending Operators</p>
            <Clock className="text-[#A87816]" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {pendingOperators}
          </p>

          <p className="mt-1 text-xs text-[#718096]">
            {totalOperators} operators in current results
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718096]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, or farm name..."
              className="w-full rounded-xl border border-[#DCE5E8] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#3E7C8A]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "All Users"],
                ["user", "Buyers"],
                ["operator", "Operators"],
                ["admin", "Admins"],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  filter === value
                    ? "bg-[#203B59] text-white"
                    : "bg-[#E5EFF2] text-[#203B59] hover:bg-[#D5E4E8]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Users List */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-[#203B59]">
            Registered Accounts
          </h2>

          <p className="mt-1 text-sm text-[#718096]">
            {users.length} account{users.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin text-[#3E7C8A]"
              size={30}
            />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white py-12 text-center">
            <AlertCircle
              className="mx-auto mb-3 text-red-500"
              size={35}
            />

            <p className="font-semibold text-[#203B59]">
              Unable to display users
            </p>

            <p className="mt-1 text-sm text-[#718096]">
              Please try loading the accounts again.
            </p>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#203B59] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3E7C8A] disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5E8] bg-white py-16 text-center">
            <Users
              className="mx-auto mb-3 text-[#3E7C8A]"
              size={35}
            />

            <p className="font-semibold text-[#203B59]">
              No users found
            </p>

            <p className="mt-1 text-sm text-[#718096]">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {users.map((user) => (
              <article
                key={user._id}
                className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                {/* User Identity */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={`${user.name}'s profile`}
                        className="h-12 w-12 shrink-0 rounded-full border border-[#E5EFF2] object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E5EFF2] text-[#203B59]">
                        <UserRound size={22} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#203B59]">
                        {user.name || "Unnamed User"}
                      </h3>

                      <p className="truncate text-sm text-[#718096]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      user.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : user.role === "operator"
                          ? "bg-[#E5EFF2] text-[#3E7C8A]"
                          : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {user.role === "user" ? "Buyer" : user.role}
                  </span>
                </div>

                {/* User Information */}
                <div className="mt-5 space-y-3 border-t border-[#E5EFF2] pt-4">
                  {user.role === "operator" && user.farmName && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <Sprout
                        size={16}
                        className="shrink-0 text-[#3E7C8A]"
                      />
                      <span>{user.farmName}</span>
                    </div>
                  )}

                  {user.phone && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <Phone
                        size={16}
                        className="shrink-0 text-[#3E7C8A]"
                      />
                      <span>{user.phone}</span>
                    </div>
                  )}

                  {user.district && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <MapPin
                        size={16}
                        className="shrink-0 text-[#3E7C8A]"
                      />
                      <span>{user.district}</span>
                    </div>
                  )}

                  {user.address && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <Home
                        size={16}
                        className="shrink-0 text-[#3E7C8A]"
                      />
                      <span className="break-words">{user.address}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                    <Mail
                      size={16}
                      className="shrink-0 text-[#3E7C8A]"
                    />
                    <span className="break-all">{user.email}</span>
                  </div>
                </div>

                {/* Verification and Registration */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EFF2] pt-4">
                  <div className="flex items-center gap-2">
                    {user.role === "operator" ? (
                      user.isVerified === true ? (
                        <>
                          <CheckCircle2
                            size={17}
                            className="text-green-600"
                          />

                          <span className="text-xs font-semibold text-green-700">
                            Verified Operator
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock
                            size={17}
                            className="text-[#A87816]"
                          />

                          <span className="text-xs font-semibold text-[#A87816]">
                            Pending Verification
                          </span>
                        </>
                      )
                    ) : user.role === "admin" ? (
                      <>
                        <ShieldCheck
                          size={17}
                          className="text-purple-600"
                        />

                        <span className="text-xs font-semibold text-purple-700">
                          Administrator
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-[#718096]">
                        Registered Buyer
                      </span>
                    )}
                  </div>

                  {user.role === "operator" && (
                    <button
                      onClick={() => setSelectedUser(user)}
                      disabled={updatingId === user._id}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        user.isVerified === true
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-[#203B59] text-white hover:bg-[#3E7C8A]"
                      }`}
                    >
                      {user.isVerified === true ? (
                        <ShieldAlert size={15} />
                      ) : (
                        <ShieldCheck size={15} />
                      )}

                      {user.isVerified === true
                        ? "Revoke Verification"
                        : "Verify Operator"}
                    </button>
                  )}
                </div>

                {/* Joined Date */}
                <div className="mt-4 flex items-center gap-2 text-xs text-[#A0AAB5]">
                  <CalendarDays size={14} />

                  <span>
                    Joined {formatDate(user.createdAt)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Verification Confirmation Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  selectedUser.isVerified
                    ? "bg-red-50 text-red-600"
                    : "bg-[#E5EFF2] text-[#203B59]"
                }`}
              >
                {selectedUser.isVerified ? (
                  <ShieldAlert size={25} />
                ) : (
                  <ShieldCheck size={25} />
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={!!updatingId}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#203B59]">
              {selectedUser.isVerified
                ? "Revoke Operator Verification?"
                : "Verify This Operator?"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              {selectedUser.isVerified
                ? `Are you sure you want to revoke verification for ${selectedUser.name}? This operator may lose access to verified operator features.`
                : `Are you sure you want to verify ${selectedUser.name}? This will allow the operator to access verified operator features and create harvest batches.`}
            </p>

            {selectedUser.farmName && (
              <div className="mt-4 rounded-xl bg-[#F3F6F5] p-3">
                <p className="text-xs text-slate-500">
                  Farm / Group Name
                </p>

                <p className="mt-1 font-semibold text-[#203B59]">
                  {selectedUser.farmName}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={!!updatingId}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleVerification}
                disabled={!!updatingId}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  selectedUser.isVerified
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-[#203B59] hover:bg-[#3E7C8A]"
                }`}
              >
                {updatingId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : selectedUser.isVerified ? (
                  "Yes, Revoke"
                ) : (
                  "Yes, Verify"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
