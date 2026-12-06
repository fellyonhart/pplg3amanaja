"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  sortable?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  striped?: boolean;
  hoverable?: boolean;
  emptyMessage?: string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (key: string) => void;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  striped = true,
  hoverable = true,
  emptyMessage = "Tidak ada data",
  loading = false,
  onRowClick,
  sortBy,
  sortOrder,
  onSort
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <TableSkeleton columns={columns.length} />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full" role="grid">
        <thead className="bg-background border-b border-border">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "px-4 py-3 text-left text-sm font-semibold text-text-secondary",
                  column.className,
                  column.sortable &&
                    "cursor-pointer select-none hover:bg-background/50"
                )}
                onClick={
                  column.sortable && onSort
                    ? () => onSort(column.key)
                    : undefined
                }
                style={{
                  minWidth: column.className?.includes("w-")
                    ? undefined
                    : "120px"
                }}
              >
                <div className="flex items-center gap-1">
                  {column.header}
                  {column.sortable &&
                    onSort &&
                    sortBy === column.key &&
                    (sortOrder === "asc" ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    ))}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  "transition-colors",
                  striped && rowIndex % 2 === 1 && "bg-background/50",
                  hoverable && "hover:bg-background",
                  onRowClick && "cursor-pointer"
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3 text-sm text-text-primary",
                      column.className
                    )}
                  >
                    {column.render
                      ? column.render(row, rowIndex)
                      : String((row as Record<string, unknown>)[column.key])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

function TableSkeleton({ columns, rows = 5 }: TableSkeletonProps) {
  return (
    <table className="w-full">
      <thead className="bg-background border-b border-border">
        <tr>
          {Array.from({ length: columns }).map((_, i) => (
            <th key={i} className="px-4 py-3">
              <div className="h-4 w-3/4 bg-border rounded animate-pulse" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex}>
            {Array.from({ length: columns }).map((_, colIndex) => (
              <td key={colIndex} className="px-4 py-3">
                <div className="h-4 w-full bg-border rounded animate-pulse" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ResponsiveTable<T>({
  columns,
  data,
  keyExtractor,
  ...props
}: TableProps<T> & { priorityColumns?: string[] }) {
  return (
    <div className="overflow-x-auto">
      <Table {...{ columns, data, keyExtractor, ...props }} />
    </div>
  );
}
