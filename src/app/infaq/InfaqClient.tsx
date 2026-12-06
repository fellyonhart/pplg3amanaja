"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Calendar, Download, Loader2, Search, Wallet } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { Input } from "@/components/ui/Form";
import { AdminLink } from "@/components/ui/AdminLink";
import { useApiList } from "@/lib/use-api-list";

interface InfaqRecord {
  id: string;
  name: string;
  amount: number;
  date: string;
  note: string | null;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportCsv(rows: InfaqRecord[]) {
  const lines = rows.map((r) => [formatDate(r.date), r.name, r.amount, r.note ?? ""]);
  const csv = [["Tanggal", "Nama", "Jumlah", "Keterangan"], ...lines]
    .map((line) => line.map(csvCell).join(","))
    .join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "infaq-pplg-x3.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function InfaqClient() {
  const { data: records, isLoading, error } = useApiList<InfaqRecord>("/api/infaq");
  const [search, setSearch] = useState("");

  const { total, thisMonth } = useMemo(() => {
    const now = new Date();
    return {
      total: records.reduce((sum, r) => sum + r.amount, 0),
      thisMonth: records
        .filter((r) => {
          const d = new Date(r.date);
          return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        })
        .reduce((sum, r) => sum + r.amount, 0),
    };
  }, [records]);

  const filtered = records.filter((r) => {
    const q = search.trim().toLowerCase();
    return !q || r.name.toLowerCase().includes(q) || (r.note ?? "").toLowerCase().includes(q);
  });

  const columns = [
    { key: "date", header: "Tanggal", render: (row: InfaqRecord) => formatDate(row.date) },
    { key: "name", header: "Nama" },
    {
      key: "amount",
      header: "Jumlah",
      render: (row: InfaqRecord) => <span className="font-medium text-primary">{formatCurrency(row.amount)}</span>,
    },
    { key: "note", header: "Keterangan", render: (row: InfaqRecord) => row.note ?? "—" },
  ];

  const summary = [
    { label: "Total Infaq", value: formatCurrency(total), icon: Wallet, tone: "bg-primary-light text-primary" },
    { label: "Bulan Ini", value: formatCurrency(thisMonth), icon: ArrowUpRight, tone: "bg-green-100 text-green-700" },
    { label: "Total Transaksi", value: String(records.length), icon: Calendar, tone: "bg-blue-100 text-blue-700" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Infaq Kelas"
          description="Rekap infaq siswa PPLG X-3."
          action={<AdminLink tab="infaq" label="Catat / kelola infaq" />}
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  size={18}
                />
                <Input
                  placeholder="Cari nama atau keterangan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  aria-label="Cari infaq"
                />
              </div>
              <button
                type="button"
                onClick={() => exportCsv(filtered)}
                disabled={filtered.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-background disabled:opacity-50"
              >
                <Download size={16} />
                Ekspor CSV
              </button>
            </div>

            <Table
              columns={columns}
              data={filtered}
              keyExtractor={(row) => row.id}
              striped
              hoverable
              emptyMessage={isLoading ? "Memuat data infaq..." : "Belum ada catatan infaq"}
            />

            {isLoading && (
              <p className="flex items-center gap-2 text-sm text-text-secondary" role="status">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat data infaq...
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
