"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { GraduationCap, LogIn, LogOut, Menu, Moon, ShieldCheck, Sun, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const links = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Tentang", href: "/tentang" },
  { name: "Struktur", href: "/struktur" },
  { name: "Siswa", href: "/siswa" },
  { name: "Kelompok", href: "/kelompok-bertiga" },
  { name: "Jadwal", href: "/jadwal" },
  { name: "Tugas", href: "/tugas-kelompok" },
  { name: "Karya", href: "/karya" },
  { name: "Galeri", href: "/galeri" },
  { name: "Infaq", href: "/infaq" },
];

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("theme-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("theme-change", onChange);
  };
}

// Default terang; gelap hanya kalau pengunjung memilihnya sendiri.
function getThemeSnapshot() {
  try {
    return localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
}

function getServerThemeSnapshot() {
  return false;
}

export function TopNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isDark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [open, setOpen] = useState(false);
  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // abaikan kalau storage diblokir
    }
    document.documentElement.classList.toggle("dark", next);
    window.dispatchEvent(new Event("theme-change"));
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const iconButton =
    "inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-text-primary";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-text-primary">PPLG X-3</span>
            <span className="block text-[11px] font-medium text-text-muted">Portal Kelas</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-primary-light text-primary"
                  : "text-text-secondary hover:bg-background hover:text-text-primary"
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className={iconButton}
            aria-label={isDark ? "Mode terang" : "Mode gelap"}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:inline-flex",
                isActive("/admin")
                  ? "bg-primary text-white"
                  : "border border-border text-text-primary hover:bg-background"
              )}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              Admin
            </Link>
          )}

          {session ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-red-600 sm:inline-flex"
            >
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover sm:inline-flex"
            >
              <LogIn size={16} aria-hidden="true" />
              Masuk
            </Link>
          )}

          <button
            type="button"
            className={cn(iconButton, "xl:hidden")}
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-surface xl:hidden">
          <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-4 sm:grid-cols-3 sm:px-6" aria-label="Menu navigasi">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-primary-light text-primary"
                    : "text-text-secondary hover:bg-background hover:text-text-primary"
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>
          <div className="mx-auto flex max-w-7xl flex-wrap gap-2 border-t border-border px-4 py-3 sm:px-6">
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary"
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Dashboard Admin
              </Link>
            )}
            {session ? (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary"
              >
                <LogOut size={16} aria-hidden="true" />
                Keluar
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
              >
                <LogIn size={16} aria-hidden="true" />
                Masuk (admin)
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
