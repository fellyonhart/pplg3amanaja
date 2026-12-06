"use client";

import { TopNav } from "./TopNav";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopNav />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} PPLG X-3. Portal kelas.</p>
          <p>Pengunjung bisa membuka semua halaman tanpa login.</p>
        </div>
      </footer>
    </div>
  );
}
