"use client";

import { cn } from "@/lib/utils";
import { ChevronRight, Clock, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface Task {
  id: string;
  title: string;
  groupName: string;
  deadline: string;
  status: "SELESAI" | "BELUM" | "PROSES";
}

export function RecentTasks() {
  // Mock data - will be replaced with real data from API
  const tasks: Task[] = [
    {
      id: "1",
      title: "Website Portfolio Kelas",
      groupName: "Tim Frontend",
      deadline: "2025-02-15",
      status: "PROSES",
    },
    {
      id: "2",
      title: "Sistem Informasi Perpustakaan",
      groupName: "Tim Backend",
      deadline: "2025-02-20",
      status: "BELUM",
    },
    {
      id: "3",
      title: "Desain Database E-Commerce",
      groupName: "Tim Database",
      deadline: "2025-02-10",
      status: "SELESAI",
    },
    {
      id: "4",
      title: "Aplikasi Todo List React Native",
      groupName: "Tim Mobile",
      deadline: "2025-02-25",
      status: "PROSES",
    },
  ];

  const getStatusConfig = (status: Task["status"]) => {
    switch (status) {
      case "SELESAI":
        return { label: "Selesai", className: "bg-green-100 text-green-700", icon: CheckCircle };
      case "PROSES":
        return { label: "Proses", className: "bg-blue-100 text-blue-700", icon: Loader2 };
      case "BELUM":
        return { label: "Belum", className: "bg-amber-100 text-amber-700", icon: AlertCircle };
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text-primary">Tugas Mendatang</h3>
        <a href="/tugas-kelompok" className="text-sm text-primary hover:text-primary-hover font-medium flex items-center gap-1">
          Lihat semua <ChevronRight size={14} />
        </a>
      </div>
      <div className="divide-y divide-border">
        {tasks.map((task) => {
          const statusConfig = getStatusConfig(task.status);
          const StatusIcon = statusConfig.icon;

          return (
            <div key={task.id} className="p-4 hover:bg-background transition-colors flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-text-primary truncate">{task.title}</h4>
                <div className="flex items-center gap-3 mt-1 text-sm text-text-muted">
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {formatDate(task.deadline)}
                  </span>
                  <span className="flex items-center gap-1">
                    {task.groupName}
                  </span>
                </div>
              </div>
              <span className={cn("px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1", statusConfig.className)}>
                <StatusIcon size={10} />
                {statusConfig.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
