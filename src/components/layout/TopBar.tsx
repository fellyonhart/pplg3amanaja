"use client";

import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Sun, Moon, Bell, Settings, User, LogOut, Menu } from "lucide-react";
import { useState, useEffect, useSyncExternalStore } from "react";

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("theme-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("theme-change", onChange);
  };
}

function getThemeSnapshot() {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return savedTheme === "dark" || (!savedTheme && prefersDark);
}

function getServerThemeSnapshot() {
  return false;
}

export function TopBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isDark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const newDark = !isDark;
    localStorage.setItem("theme", newDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", newDark);
    window.dispatchEvent(new Event("theme-change"));
  };

  const handleSignOut = () => {
    signOut({ callbackUrl: "/login" });
    setShowUserMenu(false);
  };

  const getPageTitle = () => {
    const titles: Record<string, string> = {
      "/dashboard": "Dashboard",
      "/galeri": "Galeri",
      "/tentang": "Tentang Kelas",
      "/struktur": "Struktur Kelas",
      "/siswa": "Data Siswa",
      "/kelompok-bertiga": "Kelompok Bertiga",
      "/jadwal": "Jadwal Pelajaran",
      "/tugas-kelompok": "Tugas Kelompok",
      "/karya": "Karya Siswa",
      "/infaq": "Infaq Kelas",
    };
    return titles[pathname] || "PPLG X-3 Portal";
  };

  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-sm border-b border-border">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left side - Mobile menu button and Page title */}
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-background transition-colors"
            aria-label="Buka menu"
          >
            <Menu size={24} />
          </button>
          <p className="text-lg lg:text-xl font-semibold text-text-primary hidden sm:block">
            {getPageTitle()}
          </p>
        </div>

        {/* Right side - Theme toggle, notifications, user menu */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-background transition-colors text-text-secondary hover:text-text-primary"
            aria-label={isDark ? "Mode terang" : "Mode gelap"}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-background transition-colors text-text-secondary hover:text-text-primary" aria-label="Notifikasi">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-background transition-colors"
              aria-expanded={showUserMenu}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center font-medium">
                {session?.user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <span className="hidden md:block text-sm font-medium text-text-primary">
                {session?.user?.name || "Pengguna"}
              </span>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg py-1 z-50">
                  <div className="px-4 py-3 border-b border-border">
                    <p className="text-sm font-medium text-text-primary">{session?.user?.name}</p>
                    <p className="text-xs text-text-muted capitalize">{session?.user?.role?.toLowerCase()}</p>
                  </div>
                  <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-text-secondary hover:bg-background hover:text-text-primary transition-colors">
                    <User size={16} />
                    Profil
                  </button>
                  <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-text-secondary hover:bg-background hover:text-text-primary transition-colors">
                    <Settings size={16} />
                    Pengaturan
                  </button>
                  <hr className="my-1 border-border" />
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Keluar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
