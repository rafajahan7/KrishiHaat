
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
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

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

  return (
    <header className="sticky top-0 z-50 border-b border-[#DFE7E9] bg-[#F3F6F5]/95 backdrop-blur-md">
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

          <span className="text-[25px] font-bold tracking-tight text-[#203B59]">
            KrishiHaat
            <span className="text-[#3E7C8A]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-medium text-[#263448] transition-colors hover:text-[#3E7C8A]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-[#E5EFF2]" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#203B59] transition-colors hover:text-[#3E7C8A]"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-lg border border-[#DFE7E9] px-4 py-2 text-sm font-semibold text-[#D9534F] transition-colors hover:border-[#D9534F] hover:bg-[#FFF0EF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={16} />
                {loggingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-semibold text-[#203B59] transition-colors hover:text-[#3E7C8A]"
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

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DFE7E9] text-[#203B59] md:hidden"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-[#DFE7E9] bg-[#F3F6F5] px-6 py-5 md:hidden">
          <div className="container flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-[#263448] hover:text-[#3E7C8A]"
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-[#DFE7E9] pt-4">
              {isPending ? (
                <div className="h-9 w-full animate-pulse rounded-lg bg-[#E5EFF2]" />
              ) : user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-semibold text-[#203B59]"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-2 text-left text-sm font-semibold text-[#D9534F] disabled:opacity-60"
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
                    className="text-sm font-semibold text-[#203B59]"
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
