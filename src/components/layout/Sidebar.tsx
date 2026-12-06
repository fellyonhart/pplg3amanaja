"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Images,
  Info,
  Users,
  Calendar,
  ClipboardList,
  FolderOpen,
  Wallet,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Galeri", href: "/galeri", icon: Images, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Tentang", href: "/tentang", icon: Info, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Struktur", href: "/struktur", icon: Users, roles: ["ADMIN"] },
  { name: "Siswa", href: "/siswa", icon: GraduationCap, roles: ["ADMIN"] },
  { name: "Kelompok Bertiga", href: "/kelompok-bertiga", icon: UsersRound, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Jadwal", href: "/jadwal", icon: Calendar, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Tugas Kelompok", href: "/tugas-kelompok", icon: ClipboardList, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Karya", href: "/karya", icon: FolderOpen, roles: ["ADMIN", "GURU", "SISWA"] },
  { name: "Infaq", href: "/infaq", icon: Wallet, roles: ["ADMIN"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const filteredNav = session
    ? navigation.filter((item) => item.roles.includes(session.user.role))
    : navigation.filter((item) => item.href === "/dashboard");

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-surface border border-border shadow-lg"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Buka menu"
      >
        <Menu size={24} />
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 bg-surface border-r border-border transition-all duration-300 flex flex-col",
          isCollapsed ? "w-16" : "w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        aria-label="Navigasi utama"
      >
        {/* Logo */}
        <div className={cn("flex items-center justify-between h-16 px-4 border-b border-border", isCollapsed && "justify-center")}>
          {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl text-text-primary">PPLG X-3</span>
            </Link>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              "p-2 rounded-lg hover:bg-background transition-colors",
              isCollapsed && "mx-auto"
            )}
            aria-label={isCollapsed ? "Perlebar sidebar" : "Lipat sidebar"}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? <ChevronLeft size={20} /> : <X size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu navigasi">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-secondary hover:bg-background hover:text-text-primary",
                  isCollapsed && "justify-center px-2"
                )}
                aria-current={isActive ? "page" : undefined}
                title={isCollapsed ? item.name : undefined}
                onClick={() => setIsMobileOpen(false)}
              >
                <item.icon className={cn("h-5 w-5 flex-shrink-0", isCollapsed && "mx-auto")} aria-hidden="true" />
                {!isCollapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className={cn("p-3 border-t border-border", isCollapsed && "items-center")}>
          {session ? (
            <>
              {!isCollapsed && (
                <div className="flex items-center gap-3 mb-3 px-2">
                  <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center font-medium">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{session.user?.name}</p>
                    <p className="text-xs text-text-muted capitalize">{session.user?.role?.toLowerCase()}</p>
                  </div>
                </div>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className={cn(
                  "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-text-secondary hover:bg-background hover:text-red-600 transition-colors",
                  isCollapsed && "justify-center px-2"
                )}
                title={isCollapsed ? "Keluar" : undefined}
              >
                <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!isCollapsed && <span>Keluar</span>}
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className={cn(
                "flex items-center justify-center gap-3 w-full px-3 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-colors",
                isCollapsed && "px-2"
              )}
              onClick={() => setIsMobileOpen(false)}
            >
              <LogOut className="h-5 w-5 flex-shrink-0 rotate-180" aria-hidden="true" />
              {!isCollapsed && <span>Masuk</span>}
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
