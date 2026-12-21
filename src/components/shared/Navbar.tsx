
"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Sprout, ArrowRight } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Harvests", href: "/batches" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/#about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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

        {/* Desktop navigation */}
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

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="px-3 py-2 text-sm font-semibold text-[#203B59] transition-colors hover:text-[#3E7C8A]"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="btn-primary"
          >
            Join KrishiHaat
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Mobile menu button */}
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

      {/* Mobile navigation */}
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
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
