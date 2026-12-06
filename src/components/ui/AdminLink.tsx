"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ShieldCheck } from "lucide-react";

/** Tombol pintas ke Dashboard Admin. Hanya tampil untuk admin. */
export function AdminLink({ tab, label = "Kelola data" }: { tab: string; label?: string }) {
  const { data: session } = useSession();
  if (session?.user?.role !== "ADMIN") return null;

  return (
    <Link
      href={`/admin?tab=${tab}`}
      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-background"
    >
      <ShieldCheck size={16} className="text-primary" aria-hidden="true" />
      {label}
    </Link>
  );
}
