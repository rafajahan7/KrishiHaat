
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  Sprout,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  Sun,
  Moon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "@/components/theme/ThemeProvider";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Harvests", href: "/batches" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/#about" },
];

const dashboardRoutes = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const role = user?.role as keyof typeof dashboardRoutes | undefined;
  const dashboardHref = role ? dashboardRoutes[role] : "/dashboard";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        toast.error(result.error.message || "Logout failed. Please try again.");
        return;
      }

      toast.success("You have been logged out successfully.");
      setMenuOpen(false);

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Something went wrong while logging out.");
    } finally {
      setLoggingOut(false);
    }
  }

  function ThemeToggle() {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "light"
            ? "Switch to dark mode"
            : "Switch to light mode"
        }
        title={
          theme === "light"
            ? "Switch to dark mode"
            : "Switch to light mode"
        }
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-secondary)]"
      >
        {theme === "light" ? (
          <Moon size={19} />
        ) : (
          <Sun size={19} />
        )}
      </button>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md">
      <nav className="container flex h-[76px] items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#203B59]">
            <Sprout size={23} className="text-[#F2BD55]" />
          </span>

          <span className="text-[25px] font-bold tracking-tight text-[var(--primary)]">
            KrishiHaat
            <span className="text-[var(--secondary)]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-medium text-[var(--foreground)] transition-colors hover:text-[var(--secondary)]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-[var(--surface-blue)]" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:text-[var(--secondary)]"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--coral)] transition-colors hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={16} />
                {loggingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:text-[var(--secondary)]"
              >
                Sign In
              </Link>

              <Link href="/register" className="btn-primary">
                Join KrishiHaat
                <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--background)] px-6 py-5 md:hidden">
          <div className="container flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-[var(--foreground)] hover:text-[var(--secondary)]"
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
              {isPending ? (
                <div className="h-9 w-full animate-pulse rounded-lg bg-[var(--surface-blue)]" />
              ) : user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-semibold text-[var(--primary)]"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-2 text-left text-sm font-semibold text-[var(--coral)] disabled:opacity-60"
                  >
                    <LogOut size={16} />
                    {loggingOut ? "Signing Out..." : "Sign Out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-[var(--primary)]"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary w-full"
                  >
                    Join KrishiHaat
                    <ArrowRight size={16} />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
