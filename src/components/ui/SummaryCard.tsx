"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Users,
  ClipboardList,
  Images,
  Wallet,
  Calendar,
  GraduationCap,
  FolderOpen,
} from "lucide-react";

interface SummaryCardProps {
  title: string;
  value: string;
  icon: string;
  href: string;
  color: "primary" | "secondary" | "accent" | "purple";
}

const iconMap = {
  Users,
  ClipboardList,
  Images,
  Wallet,
  Calendar,
  GraduationCap,
  FolderOpen,
};

const colorClasses = {
  primary: "bg-primary-light text-primary border-primary/20",
  secondary: "bg-secondary-light text-secondary border-secondary/20",
  accent: "bg-amber-100 text-amber-700 border-amber-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
};

const iconBgClasses = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  accent: "bg-amber-100 text-amber-700",
  purple: "bg-purple-100 text-purple-700",
};

export function SummaryCard({ title, value, icon, href, color }: SummaryCardProps) {
  const Icon = iconMap[icon as keyof typeof iconMap] || Users;

  return (
    <Link
      href={href}
      className={cn(
        "group relative block w-full p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg",
        colorClasses[color]
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>
        </div>
        <div className={cn("p-2 rounded-xl transition-colors", iconBgClasses[color])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Link>
  );
}
