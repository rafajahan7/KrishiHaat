
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

type TestResult = {
  role: string;
  status: string;
  message: string;
};

export default function TestApiPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);

  const testRole = async (role: string) => {
    try {
      setLoading(true);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Could not retrieve JWT. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/role-test/${role}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        }
      );

      const responseData = await response.json();

      if (!response.ok && !responseData.message) {
        throw new Error(`Request failed with HTTP ${response.status}.`);
      }

      setResults((previous) => [
        ...previous.filter((item) => item.role !== role),
        {
          role,
          status: String(response.status),
          message: responseData.message || "Request completed.",
        },
      ]);
    } catch (error) {
      setResults((previous) => [
        ...previous.filter((item) => item.role !== role),
        {
          role,
          status: "Error",
          message:
            error instanceof Error ? error.message : "Request failed.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-16">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-[#203B59]">
          Role Authorization Test
        </h1>

        <p className="mt-3 text-[#718096]">
          Test which dashboard your current account can access.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          {["user", "operator", "admin"].map((role) => (
            <button
              key={role}
              onClick={() => testRole(role)}
              disabled={loading}
              className="rounded-xl bg-[#203B59] px-5 py-3 font-semibold capitalize text-white hover:bg-[#294D70] disabled:opacity-50"
            >
              {loading ? "Testing..." : `Test ${role}`}
            </button>
          ))}
        </div>

        <div className="mt-7 space-y-3">
          {results.map((result) => (
            <div
              key={result.role}
              className="rounded-xl border border-[#DCE5E8] bg-[#F3F6F5] p-4"
            >
              <p className="font-semibold capitalize text-[#203B59]">
                {result.role} dashboard — HTTP {result.status}
              </p>

              <p className="mt-1 text-sm text-[#718096]">
                {result.message}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
