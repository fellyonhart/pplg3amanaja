"use client";

import Link from "next/link";
import {
  Calendar,
  GraduationCap,
  Images,
  ClipboardList,
  FolderOpen,
  Wallet,
  Users,
  ShieldCheck,
} from "lucide-react";

interface QuickLinkProps {
  name: string;
  href: string;
  icon: string;
}

const iconMap = {
  Calendar,
  GraduationCap,
  Images,
  ClipboardList,
  FolderOpen,
  Wallet,
  Users,
  ShieldCheck,
};

export function QuickLink({ name, href, icon }: QuickLinkProps) {
  const Icon = iconMap[icon as keyof typeof iconMap] || Calendar;

  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background border border-border hover:border-primary/50 hover:shadow-md transition-all duration-200"
    >
      <div className="p-2 rounded-lg bg-primary-light text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <span className="text-sm font-medium text-text-primary text-center">{name}</span>
    </Link>
  );
}
