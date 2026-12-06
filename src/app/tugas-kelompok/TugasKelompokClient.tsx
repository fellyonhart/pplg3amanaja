"use client";

import { useState } from "react";
import { AlertCircle, Calendar, CheckCircle, Loader2, Users } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/Badge";
import { AdminLink } from "@/components/ui/AdminLink";
import { useApiList } from "@/lib/use-api-list";
import { cn } from "@/lib/utils";

type Status = "SELESAI" | "BELUM" | "PROSES";

interface GroupTask {
  id: string;
  title: string;
  description: string | null;
  deadline: string;
  status: Status;
  groupName: string;
  students: { id: string; name: string; absen: number | null }[];
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export function TugasKelompokClient() {
  const { data: tasks, isLoading, error } = useApiList<GroupTask>("/api/tasks");
  const [filter, setFilter] = useState<"all" | Status>("all");

  const count = (status: Status) => tasks.filter((t) => t.status === status).length;
  const filtered = tasks.filter((t) => filter === "all" || t.status === filter);

  const filters: { value: "all" | Status; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "BELUM", label: "Belum" },
    { value: "PROSES", label: "Proses" },
    { value: "SELESAI", label: "Selesai" },
  ];

  const columns = [
    { key: "title", header: "Judul Tugas" },
    { key: "groupName", header: "Kelompok" },
    {
      key: "deadline",
      header: "Deadline",
      render: (row: GroupTask) => (
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={14} aria-hidden="true" />
          {formatDate(row.deadline)}
        </span>
      ),
    },
    { key: "status", header: "Status", render: (row: GroupTask) => <StatusBadge status={row.status} /> },
  ];

  const summary = [
    { label: "Selesai", value: count("SELESAI"), icon: CheckCircle, tone: "bg-green-100 text-green-700" },
    { label: "Proses", value: count("PROSES"), icon: Loader2, tone: "bg-blue-100 text-blue-700" },
    { label: "Belum", value: count("BELUM"), icon: AlertCircle, tone: "bg-amber-100 text-amber-700" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Tugas Kelompok"
          description="Daftar tugas kelompok dan progres pengerjaan."
          action={<AdminLink tab="tugas" label="Kelola tugas" />}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {summary.map((item) => (
            <Card key={item.label} variant="bordered" padding="sm">
              <CardContent className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.tone}`}>
                  <item.icon size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-text-primary">{item.value}</p>
                  <p className="text-sm text-text-secondary">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card variant="default">
          <CardContent className="space-y-4">
            <div
              className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-background p-1"
              role="group"
              aria-label="Filter status"
            >
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                    filter === item.value
                      ? "bg-primary text-white shadow-sm"
                      : "text-text-secondary hover:bg-surface hover:text-text-primary"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <Table
              columns={columns}
              data={filtered}
              keyExtractor={(row) => row.id}
              striped
              hoverable
              emptyMessage={isLoading ? "Memuat tugas..." : "Tidak ada tugas yang sesuai dengan filter"}
            />

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        {filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((task) => (
              <Card key={task.id} variant="hover">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-text-primary">{task.title}</h3>
                      <p className="mt-1 text-sm text-text-secondary">{task.groupName}</p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                  {task.description && <p className="text-sm text-text-secondary">{task.description}</p>}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-sm text-text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} aria-hidden="true" />
                      {formatDate(task.deadline)}
                    </span>
                    {task.students.length > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={14} aria-hidden="true" />
                        {task.students.map((s) => s.name).join(", ")}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
