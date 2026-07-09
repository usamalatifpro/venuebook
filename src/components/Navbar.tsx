"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  LogIn,
  Menu,
  UserPlus,
  X,
} from "lucide-react";
import { UserMenu } from "@/components/UserMenu";

type NavbarProps = {
  isLoggedIn: boolean;
  isAdmin: boolean;
  userName?: string;
  userRole?: "USER" | "ADMIN";
};

type NavItem = {
  href: string;
  label: string;
  icon: typeof CalendarDays;
  adminOnly?: boolean;
  guestOnly?: boolean;
};

const navItems: NavItem[] = [
  { href: "/", label: "Venues", icon: CalendarDays },
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, adminOnly: true },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
  variant = "default",
}: {
  href: string;
  label: string;
  icon: typeof CalendarDays;
  active: boolean;
  onClick?: () => void;
  variant?: "default" | "mobile";
}) {
  const baseClasses =
    variant === "mobile"
      ? "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition"
      : "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition";

  const activeClasses =
    variant === "mobile"
      ? active
        ? "bg-teal-50 text-teal-800"
        : "text-slate-700 hover:bg-slate-100"
      : active
        ? "bg-teal-50 text-teal-800 ring-1 ring-teal-100"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900";

  return (
    <Link href={href} onClick={onClick} className={`${baseClasses} ${activeClasses}`}>
      <Icon className={variant === "mobile" ? "h-5 w-5" : "h-4 w-4"} />
      {label}
    </Link>
  );
}

export function Navbar({ isLoggedIn, isAdmin, userName, userRole }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const visibleItems = navItems.filter((item) => {
    if (item.adminOnly) return isAdmin;
    if (item.guestOnly) return !isLoggedIn;
    return true;
  });

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-200 ${
        scrolled
          ? "border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-lg"
          : "border-transparent bg-white/90 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="group flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-teal-700 text-sm font-bold text-white shadow-sm shadow-teal-600/20 transition group-hover:scale-[1.02]">
            VB
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
              VenueBook
            </p>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              UK hospitality bookings
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {visibleItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isActive(item.href)}
            />
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isLoggedIn && userName && userRole ? (
            <UserMenu name={userName} role={userRole} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="mx-auto max-w-6xl space-y-2 px-4 py-4 sm:px-6">
            {visibleItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isActive(item.href)}
                onClick={() => setMobileOpen(false)}
                variant="mobile"
              />
            ))}

            <div className="my-2 h-px bg-slate-200" />

            {isLoggedIn && userName && userRole ? (
              <div className="rounded-xl bg-slate-50 p-4">
                <UserMenu name={userName} role={userRole} variant="mobile" />
              </div>
            ) : (
              <div className="grid gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  <UserPlus className="h-4 w-4" />
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
