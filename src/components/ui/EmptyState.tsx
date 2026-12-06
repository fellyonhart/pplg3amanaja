"use client";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-12 px-4", className)}>
      {icon && (
        <div className="w-16 h-16 rounded-full bg-background border border-border flex items-center justify-center text-text-muted mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-text-primary mb-1">{title}</h3>
      {description && (
        <p className="text-text-secondary mb-6 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse bg-border rounded", className)} />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border p-6 space-y-4 animate-pulse">
      <div className="h-6 w-3/4 bg-border rounded" />
      <div className="h-4 w-full bg-border rounded" />
      <div className="h-4 w-5/6 bg-border rounded" />
      <div className="h-4 w-4/6 bg-border rounded" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-full bg-border rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-border" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 bg-border rounded" />
            <div className="h-3 w-1/2 bg-border rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
