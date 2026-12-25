
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "@/components/theme/ThemeProvider";
import Footer from "@/components/shared/Footer";

import {
  Menu,
  X,
  Home,
  LayoutDashboard,
  ShoppingBasket,
  CreditCard,
  Sprout,
  PlusCircle,
  Package,
  Users,
  BarChart3,
  UserCircle,
  ChevronLeft,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
  role: "user" | "operator" | "admin";
}

const navigation = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBasket },
    { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add a Batch", href: "/dashboard/operator/batches/new", icon: PlusCircle },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: BarChart3 },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
  ],
};

const roleLabels = {
  user: "Buyer",
  operator: "Operator",
  admin: "Administrator",
};

export default function DashboardShell({
  children,
  role,
}: DashboardShellProps) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const { data: session } = authClient.useSession();
  const { theme, toggleTheme } = useTheme();

  const user = session?.user;
  const menuItems = navigation[role];

  async function handleLogout() {
    try {
      await authClient.signOut();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  function isActiveRoute(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const activeLinkClass =
    "bg-[#203B59] !text-white shadow-md shadow-[#203B59]/15 [&_svg]:!text-white [&_span]:!text-white";

  const inactiveLinkClass =
    "text-[var(--muted)] hover:bg-[var(--surface-blue)] hover:text-[var(--primary)]";

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#203B59]/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
          {!collapsed && (
            <Link
              href="/"
              className="font-serif text-2xl font-bold tracking-tight text-[var(--primary)]"
            >
              Krishi<span className="text-[var(--secondary)]">Haat</span>
            </Link>
          )}

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {!collapsed && (
            <p className="px-3 pb-2 pt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
              Dashboard Menu
            </p>
          )}

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                  active ? activeLinkClass : inactiveLinkClass
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={2}
                  className={`shrink-0 ${
                    active ? "!text-white" : "text-current"
                  }`}
                />

                {!collapsed && (
                  <span className={active ? "!text-white" : ""}>
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/dashboard/profile"
            onClick={() => setSidebarOpen(false)}
            title={collapsed ? "My Profile" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
              pathname === "/dashboard/profile"
                ? activeLinkClass
                : inactiveLinkClass
            }`}
          >
            <UserCircle
              size={19}
              strokeWidth={2}
              className={`shrink-0 ${
                pathname === "/dashboard/profile"
                  ? "!text-white"
                  : "text-current"
              }`}
            />

            {!collapsed && (
              <span
                className={
                  pathname === "/dashboard/profile" ? "!text-white" : ""
                }
              >
                My Profile
              </span>
            )}
          </Link>
        </div>

        {/* Sidebar Bottom Actions */}
        <div className="shrink-0 border-t border-[var(--border)] p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--primary)] lg:flex"
          >
            <ChevronLeft
              size={18}
              className={`transition-transform duration-300 ${
                collapsed ? "rotate-180" : ""
              }`}
            />

            {!collapsed && "Collapse sidebar"}
          </button>

          <Link
            href="/"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${inactiveLinkClass}`}
          >
            <Home size={19} className="shrink-0" />
            {!collapsed && <span>Back to Home</span>}
          </Link>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[var(--coral)] transition hover:bg-[var(--surface-secondary)]"
          >
            <LogOut size={19} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Dashboard Content */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 shadow-sm backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[var(--primary)] transition hover:bg-[var(--surface-secondary)] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={23} />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wide text-[var(--muted)]">
                KrishiHaat Workspace
              </p>

              <h1 className="truncate text-lg font-bold leading-6 text-[var(--primary)] sm:text-xl">
                {roleLabels[role]} Dashboard
              </h1>
            </div>
          </div>

          <div className="ml-3 flex shrink-0 items-center gap-3">
            {/* Theme Toggle */}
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
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
            >
              {theme === "light" ? (
                <Moon size={19} />
              ) : (
                <Sun size={19} />
              )}
            </button>

            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-bold leading-5 text-[var(--primary)]">
                {user?.name || "Loading..."}
              </p>

              <p className="mt-0.5 text-xs font-medium text-[var(--muted)]">
                {roleLabels[role]}
              </p>
            </div>

            {user?.image ? (
              <img
                src={user.image}
                alt="Profile"
                className="h-11 w-11 rounded-full border-2 border-[var(--border)] bg-[var(--surface-blue)] object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--border)] bg-[#203B59] text-base font-bold text-[#F2BD55]">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </div>
        </header>

        {/* Main Page Content */}
        <main className="w-full flex-1 p-4 sm:p-7 lg:p-8">
          {children}
        </main>

        {/* Shared Footer */}
        <Footer />
      </div>
    </div>
  );
}
