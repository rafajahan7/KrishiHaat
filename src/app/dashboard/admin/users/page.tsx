
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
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
} from "lucide-react";

const API_URL = "https://krishihaat-server-8j7w.onrender.com/api/operators";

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
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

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
        `${API_URL}/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load users.");
      }

      setUsers(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadUsers]);

  async function toggleVerification(user: User) {
    const nextStatus = !user.isVerified;

    const action = nextStatus ? "verify" : "revoke verification for";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.name}?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(user._id);
      setError("");
      setMessage("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/verification/${user._id}`,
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

      setMessage(result.message);
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const totalBuyers = users.filter((u) => u.role === "user").length;
  const totalOperators = users.filter((u) => u.role === "operator").length;
  const pendingOperators = users.filter(
    (u) => u.role === "operator" && u.isVerified !== true
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#3E7C8A]">
            <Users size={17} />
            USER MANAGEMENT
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#203B59] sm:text-4xl">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-[#718096]">
            View registered users and manage farmer operator verification.
          </p>
        </div>

        <button
          onClick={loadUsers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E8] bg-white px-4 py-3 text-sm font-semibold text-[#203B59] transition hover:bg-[#E5EFF2] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">Total Users</p>
            <Users className="text-[#3E7C8A]" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {users.length}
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
            <p className="text-sm text-[#718096]">Operators</p>
            <Sprout className="text-[#3E7C8A]" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#203B59]">
            {totalOperators}
          </p>
          <p className="mt-1 text-xs text-[#A87816]">
            {pendingOperators} pending verification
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
              onChange={(e) => setSearch(e.target.value)}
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
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#203B59]">
              Registered Accounts
            </h2>
            <p className="mt-1 text-sm text-[#718096]">
              {users.length} account{users.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin text-[#3E7C8A]"
              size={30}
            />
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
                className="rounded-2xl border border-[#DCE5E8] bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E5EFF2] text-[#203B59]">
                        <UserRound size={22} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#203B59]">
                        {user.name}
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

                <div className="mt-5 space-y-3 border-t border-[#E5EFF2] pt-4">
                  {user.role === "operator" && user.farmName && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <Sprout size={16} />
                      {user.farmName}
                    </div>
                  )}

                  {user.phone && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <Phone size={16} />
                      {user.phone}
                    </div>
                  )}

                  {user.district && (
                    <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                      <MapPin size={16} />
                      {user.district}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm text-[#263448]/70">
                    <Mail size={16} />
                    <span className="truncate">{user.email}</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EFF2] pt-4">
                  <div className="flex items-center gap-2">
                    {user.role === "operator" ? (
                      user.isVerified ? (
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
                      onClick={() => toggleVerification(user)}
                      disabled={updatingId === user._id}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                        user.isVerified
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-[#203B59] text-white hover:bg-[#3E7C8A]"
                      }`}
                    >
                      {updatingId === user._id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : user.isVerified ? (
                        <ShieldAlert size={15} />
                      ) : (
                        <ShieldCheck size={15} />
                      )}

                      {user.isVerified ? "Revoke Verification" : "Verify Operator"}
                    </button>
                  )}
                </div>

                {user.createdAt && (
                  <p className="mt-4 text-xs text-[#A0AAB5]">
                    Joined{" "}
                    {new Date(user.createdAt).toLocaleDateString("en-BD", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
