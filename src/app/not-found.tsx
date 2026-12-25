
import Link from "next/link";
import { ArrowLeft, Home, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-5 py-12">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
            <Sprout className="h-8 w-8 text-[var(--secondary)]" />
          </div>
        </div>

        <div className="relative mx-auto mb-8 max-w-lg">
          <svg
            viewBox="0 0 520 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Illustration of a peaceful farm with hills, crops, a barn and a winding path"
            className="w-full"
          >
            <circle cx="410" cy="65" r="34" fill="#F2BD55" />

            <path
              d="M0 175C85 105 150 135 225 170C310 210 390 100 520 145V300H0V175Z"
              fill="#8BAF91"
              opacity="0.35"
            />
            <path
              d="M0 215C100 155 190 185 270 215C365 250 435 175 520 195V300H0V215Z"
              fill="#8BAF91"
              opacity="0.75"
            />

            <path
              d="M205 300C220 255 245 245 260 220C280 190 285 170 280 145"
              stroke="#F2BD55"
              strokeWidth="34"
              strokeLinecap="round"
            />

            <path
              d="M130 165L195 115L260 165V235H130V165Z"
              fill="var(--surface)"
              stroke="var(--foreground)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M115 166L195 100L275 166"
              stroke="#D77C63"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="174"
              y="185"
              width="42"
              height="50"
              rx="3"
              fill="#3E7C8A"
            />
            <path
              d="M195 185V235M174 210H216"
              stroke="#FFFFFF"
              strokeWidth="3"
            />

            <path
              d="M65 225V165M65 190L42 174M65 200L88 178"
              stroke="#3E7C8A"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M42 174C44 158 62 157 65 165C66 181 52 183 42 174Z"
              fill="#3E7C8A"
            />
            <path
              d="M88 178C87 161 70 158 65 165C64 180 77 186 88 178Z"
              fill="#3E7C8A"
            />

            <path
              d="M350 225V175M350 193L330 180M350 202L370 185"
              stroke="#3E7C8A"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M330 180C332 165 347 165 350 175C350 188 338 190 330 180Z"
              fill="#3E7C8A"
            />
            <path
              d="M370 185C368 170 354 168 350 175C349 188 362 194 370 185Z"
              fill="#3E7C8A"
            />

            <path
              d="M305 105C315 91 335 91 345 105"
              stroke="var(--foreground)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M335 85C345 71 365 73 372 87"
              stroke="var(--foreground)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="text-7xl font-black tracking-tight text-[var(--foreground)]">
          404
        </p>

        <h1 className="mt-3 text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
          Oops! This page has wandered off.
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--muted)] sm:text-base">
          Looks like this harvest path doesn&apos;t exist. Let&apos;s get you
          back to the fresh beginnings of KrishiHaat.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--secondary)] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
        >
          <Home className="h-4 w-4" />
          Back to Home
          <ArrowLeft className="h-4 w-4 rotate-180" />
        </Link>
      </div>
    </main>
  );
}
