
import Link from "next/link";
import {
  Sprout,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors duration-200">
      {/* Main Footer */}
      <div className="container grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2BD55]">
              <Sprout size={24} className="text-[#203B59]" />
            </span>

            <span className="text-2xl font-bold tracking-tight text-[var(--primary)]">
              KrishiHaat<span className="text-[#F2BD55]">.</span>
            </span>
          </Link>

          <p className="mt-6 max-w-xs text-sm leading-7 text-[var(--muted)]">
            Connecting Bangladesh's farmers directly with homes through
            seasonal harvest pre-orders. Better connections, fresher harvests.
          </p>

          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-sm font-bold transition-colors hover:border-[#F2BD55] hover:bg-[#F2BD55] hover:text-[#203B59]"
            >
              f
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-xs font-bold transition-colors hover:border-[#F2BD55] hover:bg-[#F2BD55] hover:text-[#203B59]"
            >
              IG
            </a>

            <a
              href="https://x.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-sm font-semibold transition-colors hover:border-[#F2BD55] hover:bg-[#F2BD55] hover:text-[#203B59]"
            >
              𝕏
            </a>
          </div>
        </div>

        {/* Explore */}
        <div>
          <h3 className="text-sm font-bold tracking-wide text-[var(--foreground)]">
            Explore
          </h3>

          <ul className="mt-6 space-y-4 text-sm text-[var(--muted)]">
            <li>
              <Link href="/" className="transition-colors hover:text-[var(--secondary)]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/batches" className="transition-colors hover:text-[var(--secondary)]">
                Browse Harvests
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="transition-colors hover:text-[var(--secondary)]">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/#about" className="transition-colors hover:text-[var(--secondary)]">
                About KrishiHaat
              </Link>
            </li>
          </ul>
        </div>

        {/* For Farmers */}
        <div>
          <h3 className="text-sm font-bold tracking-wide text-[var(--foreground)]">
            For Farmers
          </h3>

          <ul className="mt-6 space-y-4 text-sm text-[var(--muted)]">
            <li>
              <Link href="/register" className="transition-colors hover:text-[var(--secondary)]">
                Become an Operator
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition-colors hover:text-[var(--secondary)]">
                Operator Login
              </Link>
            </li>
            <li>
              <Link href="/register" className="transition-colors hover:text-[var(--secondary)]">
                Join KrishiHaat
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-bold tracking-wide text-[var(--foreground)]">
            Get in Touch
          </h3>

          <ul className="mt-6 space-y-5 text-sm text-[var(--muted)]">
            <li className="flex items-start gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              <span>Dhaka, Bangladesh</span>
            </li>

            <li className="flex items-center gap-3">
              <Mail size={17} className="shrink-0 text-[var(--accent)]" />
              <a
                href="mailto:hello@krishihaat.com"
                className="transition-colors hover:text-[var(--secondary)]"
              >
                hello@krishihaat.com
              </a>
            </li>

            <li className="flex items-center gap-3">
              <Phone size={17} className="shrink-0 text-[var(--accent)]" />
              <span>Contact support</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[var(--border)]">
        <div className="container flex flex-col items-center justify-between gap-4 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[var(--muted)]">
            © 2026 KrishiHaat. All rights reserved.
          </p>

          <p className="text-xs text-[var(--muted)]">
            Grown with care in Bangladesh.
          </p>
        </div>
      </div>
    </footer>
  );
}
