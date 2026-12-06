"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Bell,
  CalendarOff,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { useJadwalNotif } from "@/lib/use-jadwal-notif";
import { hasAdminDashboardAccess } from "@/lib/admin-access";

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

function formatClock(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const taskStatusLabels: Record<string, string> = {
  BELUM: "Belum",
  PROSES: "Berjalan",
  SELESAI: "Selesai",
};

function formatDeadline(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

// Nav bergaya panel toggle: baris menu, hover biru mengikuti theme,
// jam live, dan lonceng notifikasi jadwal (hari ini/libur + tugas).
export function TopNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isDark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [clock, setClock] = useState<string | null>(null);
  const { notif, error: notifError } = useJadwalNotif();
  const canAccessAdmin = session?.user ? hasAdminDashboardAccess(session.user) : false;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // Jam real-time; dimulai setelah mount agar cocok dengan render server.
  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Tutup panel dengan tombol Escape.
  useEffect(() => {
    if (!open && !notifOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, notifOpen]);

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

  // Baris menu: font normal (mengikuti font situs), aktif/hover biru.
  const rowClass = (active: boolean) =>
    cn(
      "flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors",
      active
        ? "bg-primary text-white"
        : "text-text-primary hover:bg-primary hover:text-white focus-visible:bg-primary focus-visible:text-white"
    );

  const closeAll = () => {
    setOpen(false);
    setNotifOpen(false);
  };

  const notifKind = notif?.state.kind;
  const hasTaskAlert =
    notif !== null && (notifKind === "libur" || notifKind === "kosong") && notif.pendingTasks.length > 0;
  // Titik merah-hijau biru: hanya saat ada yang perlu diperhatikan.
  const showNotifDot = notifKind === "berlangsung" || hasTaskAlert;

  const renderNotifBody = () => {
    if (notifError) {
      return (
        <p role="alert" className="text-sm text-red-600">
          {notifError}
        </p>
      );
    }
    if (!notif) {
      return (
        <p className="text-sm text-text-muted" role="status">
          Memuat notifikasi...
        </p>
      );
    }

    const { state, pendingTasks } = notif;
    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2.5">
          {state.kind === "libur" ? (
            <CalendarOff size={17} className="mt-0.5 shrink-0 text-text-muted" aria-hidden="true" />
          ) : (
            <span className="relative mt-1.5 flex h-2.5 w-2.5 shrink-0">
              {state.kind === "berlangsung" && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              )}
              <span
                className={cn(
                  "relative inline-flex h-2.5 w-2.5 rounded-full",
                  state.kind === "berlangsung" ? "bg-primary" : "bg-text-muted"
                )}
              />
            </span>
          )}
          <div className="text-sm">
            {state.kind === "berlangsung" && (
              <>
                <p className="font-semibold text-text-primary">Sedang berlangsung: {state.subject}</p>
                <p className="font-mono text-xs tabular-nums text-text-secondary">
                  {state.startTime} - {state.endTime}
                </p>
              </>
            )}
            {state.kind === "akan" && (
              <>
                <p className="font-semibold text-text-primary">Akan dimulai: {state.subject}</p>
                <p className="font-mono text-xs tabular-nums text-text-secondary">pukul {state.startTime}</p>
              </>
            )}
            {state.kind === "selesai" && (
              <p className="font-medium text-text-secondary">Pelajaran hari ini sudah selesai.</p>
            )}
            {state.kind === "libur" && (
              <p className="font-medium text-text-secondary">Hari libur — tidak ada agenda.</p>
            )}
            {state.kind === "kosong" && (
              <p className="font-medium text-text-secondary">Tidak ada jadwal pelajaran hari ini.</p>
            )}
          </div>
        </div>

        {(state.kind === "libur" || state.kind === "kosong") && (
          <div className="border-t border-border pt-2.5">
            {pendingTasks.length > 0 ? (
              <>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Tugas belum beres
                </p>
                <ul className="space-y-1.5">
                  {pendingTasks.map((task) => (
                    <li key={task.title} className="text-sm">
                      <span className="text-text-primary">{task.title}</span>
                      <span className="block text-xs text-text-muted">
                        Deadline {formatDeadline(task.deadline)} ·{" "}
                        {taskStatusLabels[task.status] ?? task.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-xs text-text-muted">Tidak ada tugas tersisa.</p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={closeAll}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <span className="text-base font-bold text-text-primary">PPLG X-3</span>
        </Link>

        <div className="relative ml-auto flex items-center gap-1.5">
          {clock && (
            <span
              className="mr-1 hidden font-mono text-sm tabular-nums text-text-secondary sm:inline-flex"
              aria-label="Waktu sekarang"
            >
              {clock}
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className={iconButton}
            aria-label={isDark ? "Mode terang" : "Mode gelap"}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen((value) => !value);
              setOpen(false);
            }}
            aria-expanded={notifOpen}
            aria-controls="notif-panel"
            aria-label="Notifikasi jadwal"
            className={cn(
              iconButton,
              "relative",
              notifOpen && "bg-background text-text-primary"
            )}
          >
            <Bell size={19} aria-hidden="true" />
            {showNotifDot && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen((value) => !value);
              setNotifOpen(false);
            }}
            aria-expanded={open}
            aria-controls="nav-panel"
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
              open
                ? "border-primary bg-primary text-white"
                : "border-border text-text-primary hover:border-primary hover:text-primary"
            )}
          >
            {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            Menu
          </button>

          {(open || notifOpen) && (
            <div
              className="fixed inset-0 -z-10 bg-black/10 dark:bg-black/50"
              onClick={closeAll}
              aria-hidden="true"
            />
          )}

          {notifOpen && (
            <div
              id="notif-panel"
              className="absolute right-0 top-full z-10 mt-2 w-80 border border-border bg-background p-4 shadow-xl"
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">
                Info pelajaran
              </p>
              {renderNotifBody()}
            </div>
          )}

          {open && (
            <nav
              id="nav-panel"
              aria-label="Menu navigasi"
              className="absolute right-0 top-full z-10 mt-2 flex max-h-[calc(100vh-6rem)] w-72 flex-col gap-0.5 overflow-y-auto border border-border bg-background p-1 shadow-xl"
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  onClick={closeAll}
                  className={rowClass(isActive(link.href))}
                >
                  {link.name}
                  <span aria-hidden="true" className="text-xs">
                    ↗
                  </span>
                </Link>
              ))}

              {canAccessAdmin && (
                <div className="mt-1 border-t border-border pt-1">
                  <Link
                    href="/admin"
                    aria-current={isActive("/admin") ? "page" : undefined}
                    onClick={closeAll}
                    className={rowClass(isActive("/admin"))}
                  >
                    Admin
                    <ShieldCheck size={15} aria-hidden="true" />
                  </Link>
                </div>
              )}

              {session && (
                <div className="border-t border-border pt-1">
                  <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={rowClass(false)}>
                    Keluar
                    <LogOut size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
