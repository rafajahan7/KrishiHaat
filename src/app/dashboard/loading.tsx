
import { LoaderCircle, LayoutDashboard, Sprout } from "lucide-react";

export default function DashboardLoading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-4">
      <div className="flex w-full max-w-sm flex-col items-center">
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--surface-blue)]">
          <LayoutDashboard className="h-9 w-9 text-[var(--foreground)]" />
          <Sprout className="absolute -bottom-2 -right-2 h-7 w-7 rounded-full bg-[var(--background)] p-1 text-[var(--secondary)]" />
        </div>

        <h2 className="text-xl font-bold text-[var(--foreground)]">
          Loading your dashboard...
        </h2>

        <p className="mt-2 text-center text-sm text-[var(--muted)]">
          Preparing your KrishiHaat workspace.
        </p>

        <div className="mt-7 flex items-center gap-2 text-sm font-medium text-[var(--secondary)]">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Please wait
        </div>

        <div className="mt-6 w-full space-y-3">
          <div className="h-14 animate-pulse rounded-xl bg-[var(--surface-blue)]" />
          <div className="h-28 animate-pulse rounded-xl bg-[var(--surface-blue)]" />
          <div className="h-28 animate-pulse rounded-xl bg-[var(--surface-blue)]" />
        </div>
      </div>
    </main>
  );
}
