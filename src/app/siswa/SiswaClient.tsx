"use client";

import { useMemo, useState } from "react";
import { Download, Search, UserRound, UsersRound } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Form";
import { Badge } from "@/components/ui/Badge";
import { AdminLink } from "@/components/ui/AdminLink";
import { useApiList } from "@/lib/use-api-list";
import { studentRoles } from "@/lib/student-roles";
import { cn } from "@/lib/utils";
import type { GenderCode, GenderSource } from "@/lib/gender";

interface Student {
  id: string;
  absen: number | null;
  name: string;
  genderResolved: GenderCode | null;
  genderSource: GenderSource;
  group: { number: number } | null;
  // Hanya dikirim server kalau yang membuka adalah admin.
  nis?: string;
  phone?: string | null;
  email?: string | null;
}

type GenderFilter = "all" | "L" | "P";

function GenderBadge({ student }: { student: Student }) {
  if (!student.genderResolved) {
    return null;
  }
  const isMale = student.genderResolved === "L";
  return (
    <span className="inline-flex items-center gap-2">
      <Badge
        className={
          isMale
            ? "border-blue-200 bg-blue-100 text-blue-700"
            : "border-pink-200 bg-pink-100 text-pink-700"
        }
      >
        {isMale ? "Laki-laki" : "Perempuan"}
      </Badge>
      {student.genderSource === "auto" && (
        <span className="text-xs text-text-muted" title="Ditebak otomatis dari nama">
          otomatis
        </span>
      )}
    </span>
  );
}

function getStudentInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportCsv(rows: Student[], includePrivate: boolean) {
  const header = ["Absen", "Nama", "Gender", "Kelompok", ...(includePrivate ? ["NIS", "Telepon", "Email"] : [])];
  const lines = rows.map((s) => [
    s.absen ?? "",
    s.name,
    s.genderResolved === "L" ? "Laki-laki" : s.genderResolved === "P" ? "Perempuan" : "",
    s.group ? `Kelompok ${s.group.number}` : "",
    ...(includePrivate ? [s.nis ?? "", s.phone ?? "", s.email ?? ""] : []),
  ]);
  const csv = [header, ...lines].map((line) => line.map(csvCell).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "siswa-pplg-x3.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function SiswaClient() {
  const { data: students, isLoading, error } = useApiList<Student>("/api/students");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<GenderFilter>("all");
  const counts = useMemo(
    () => ({
      all: students.length,
      L: students.filter((s) => s.genderResolved === "L").length,
      P: students.filter((s) => s.genderResolved === "P").length,
    }),
    [students]
  );

  const showPrivate = students.some((s) => s.nis !== undefined);

  const filtered = students.filter((student) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      student.name.toLowerCase().includes(q) ||
      (student.nis ?? "").includes(q) ||
      (student.email ?? "").toLowerCase().includes(q);
    const matchesGender = filter === "all" || student.genderResolved === filter;
    return matchesSearch && matchesGender;
  });

  const filters: { value: GenderFilter; label: string; count: number }[] = [
    { value: "all", label: "Semua", count: counts.all },
    { value: "L", label: "Laki-laki", count: counts.L },
    { value: "P", label: "Perempuan", count: counts.P },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Data Siswa"
          description="Daftar siswa kelas PPLG X-3. Gender ditebak otomatis dari nama dan bisa dikoreksi admin."
          action={<AdminLink tab="siswa" label="Kelola siswa" />}
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {[
            { label: "Total Siswa", value: counts.all, color: "text-primary" },
            { label: "Laki-laki", value: counts.L, color: "text-info" },
            { label: "Perempuan", value: counts.P, color: "text-pink-500" },
          ].map((item) => (
            <Card key={item.label} variant="bordered" padding="sm">
              <CardContent className="py-2 text-center">
                <p className={cn("text-3xl font-bold", item.color)}>{item.value}</p>
                <p className="text-sm text-text-secondary">{item.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card variant="default">
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-background p-1"
                role="group"
                aria-label="Filter gender"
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
                    {item.label} <span className="opacity-70">({item.count})</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:max-w-xl">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <Input
                    placeholder="Cari nama..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                    aria-label="Cari siswa"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => exportCsv(filtered, showPrivate)}
                  disabled={filtered.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-background disabled:opacity-50"
                >
                  <Download size={16} />
                  Ekspor CSV
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        <section
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-label="Daftar siswa"
          aria-busy={isLoading}
          role="list"
        >
          {isLoading ? (
            <>
              {Array.from({ length: 8 }, (_, index) => (
                <Card key={index} role="listitem" variant="default" className="min-h-72 animate-pulse">
                  <CardContent className="flex flex-col items-center gap-4 pt-3">
                    <div className="h-24 w-24 rounded-full bg-border" />
                    <div className="h-5 w-3/4 rounded bg-border" />
                    <div className="h-6 w-24 rounded-full bg-border" />
                  </CardContent>
                </Card>
              ))}
              <p className="sr-only" role="status">Memuat data siswa...</p>
            </>
          ) : filtered.length > 0 ? (
            filtered.map((student) => (
              <Card key={student.id} role="listitem" variant="hover" className="relative h-full">
                <span className="absolute right-4 top-4 flex h-9 min-w-9 items-center justify-center rounded-full bg-primary px-2 text-sm font-semibold text-white">
                  {student.absen ?? "—"}
                </span>
                <CardContent className="flex h-full flex-col items-center px-2 pt-3 text-center">
                  <div
                    className={cn(
                      "flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold ring-4",
                      student.genderResolved === "P"
                        ? "bg-pink-50 text-pink-700 ring-pink-100"
                        : student.genderResolved === "L"
                          ? "bg-primary-light text-primary ring-primary/10"
                          : "bg-background text-text-secondary ring-border"
                    )}
                    aria-hidden="true"
                  >
                    {getStudentInitials(student.name) || <UserRound className="h-10 w-10" />}
                  </div>
                  <h2 className="mt-5 line-clamp-2 min-h-12 text-lg font-semibold text-text-primary">
                    {student.name}
                  </h2>
                  {(() => {
                    const role = studentRoles[student.name];
                    if (!role) return null;
                    const RoleIcon = role.icon;
                    return (
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                        <RoleIcon size={13} aria-hidden="true" />
                        {role.label}
                      </span>
                    );
                  })()}
                  <div className="mt-2">
                    <GenderBadge student={student} />
                  </div>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-sm text-text-secondary">
                    <UsersRound className="h-4 w-4 text-primary" aria-hidden="true" />
                    {student.group ? `Kelompok ${student.group.number}` : "Belum ada kelompok"}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card role="listitem" variant="default" className="col-span-full">
              <CardContent className="py-12 text-center">
                <UserRound className="mx-auto h-10 w-10 text-text-muted" aria-hidden="true" />
                <p className="mt-3 font-medium text-text-primary">Tidak ada siswa yang cocok</p>
                <p className="mt-1 text-sm text-text-secondary">Coba ubah kata pencarian atau filter gender.</p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
