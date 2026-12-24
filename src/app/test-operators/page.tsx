
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

type Operator = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  district?: string;
  farmName?: string;
};

export default function TestOperatorsPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Please log in again.");
    }

    return data.token;
  };

  const fetchOperators = async () => {
    try {
      setLoading(true);
      setMessage("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/operators/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load operators."
        );
      }

      setOperators(result.data || []);
      setMessage(
        `${result.count ?? result.data?.length ?? 0} pending operator(s) found.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyOperator = async (id: string) => {
    try {
      setLoading(true);
      setMessage("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/operators/verify/${id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Verification failed."
        );
      }

      setMessage(result.message || "Operator verified successfully.");

      // Refresh the pending operator list.
      const refreshResponse = await fetch(
        `${API_URL}/operators/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const refreshResult = await refreshResponse.json();

      if (!refreshResponse.ok) {
        throw new Error(
          refreshResult.message || "Failed to refresh operators."
        );
      }

      setOperators(refreshResult.data || []);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F6F5] px-4 py-16">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-[#203B59]">
          Operator Verification Test
        </h1>

        <p className="mt-3 text-[#718096]">
          View and verify farmer groups waiting for admin approval.
        </p>

        <button
          onClick={fetchOperators}
          disabled={loading}
          className="mt-7 rounded-xl bg-[#203B59] px-6 py-3 font-semibold text-white hover:bg-[#294D70] disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load Pending Operators"}
        </button>

        {message && (
          <p className="mt-5 rounded-lg bg-[#E5EFF2] p-4 text-sm text-[#203B59]">
            {message}
          </p>
        )}

        <div className="mt-7 space-y-4">
          {operators.map((operator) => (
            <div
              key={operator._id}
              className="rounded-xl border border-[#DCE5E8] p-5"
            >
              <h2 className="text-lg font-bold text-[#203B59]">
                {operator.farmName || operator.name}
              </h2>

              <p className="mt-2 text-sm text-[#718096]">
                Name: {operator.name}
              </p>

              <p className="text-sm text-[#718096]">
                Email: {operator.email}
              </p>

              <p className="text-sm text-[#718096]">
                Phone: {operator.phone || "Not provided"}
              </p>

              <p className="text-sm text-[#718096]">
                District: {operator.district || "Not provided"}
              </p>

              <button
                onClick={() => verifyOperator(operator._id)}
                disabled={loading}
                className="mt-4 rounded-lg bg-[#3E7C8A] px-5 py-2.5 font-semibold text-white hover:bg-[#326775] disabled:opacity-50"
              >
                Verify Operator
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
