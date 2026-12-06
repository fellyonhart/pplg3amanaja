"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Form";
import { cn } from "@/lib/utils";
import { DELEGABLE_ADMIN_RESOURCE_SLUGS } from "@/lib/admin-access";
import { ADMIN_RESOURCES, type AdminField, type AdminResource } from "@/lib/admin-resources";

type Row = { id: string } & Record<string, unknown>;
type GenderFilter = "all" | "L" | "P" | "unknown";

async function request(url: string, method: "GET" | "POST" | "PATCH" | "DELETE", body?: unknown) {
  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : "";
    throw new Error(message || "Permintaan gagal.");
  }
  return data;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function initialForm(resource: AdminResource, row: Row | null) {
  const form: Record<string, string> = {};
  for (const field of resource.fields) {
    if (!row) {
      form[field.key] = field.defaultValue ?? (field.type === "date" ? todayIso() : "");
      continue;
    }
    const value = row[field.key];
    if (field.type === "password" || value === null || value === undefined) form[field.key] = "";
    else if (field.type === "permissions" && Array.isArray(value)) {
      form[field.key] = value.filter((permission): permission is string => typeof permission === "string").join(",");
    }
    else if (field.type === "date") form[field.key] = String(value).slice(0, 10);
    else form[field.key] = String(value);
  }
  return form;
}

function formatValue(field: AdminField, value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (field.type === "date") {
    return new Date(String(value)).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  if (field.type === "permissions" && Array.isArray(value)) {
    const labels = value.map((slug) => ADMIN_RESOURCES.find((resource) => resource.slug === slug)?.label ?? String(slug));
    return labels.length > 0 ? labels.join(", ") : "Tidak ada";
  }
  if (field.key === "amount") return `Rp ${Number(value).toLocaleString("id-ID")}`;
  if (field.type === "select") {
    return field.options?.find((option) => option.value === value)?.label ?? String(value);
  }
  return String(value);
}

function describeRow(resource: AdminResource, row: Row) {
  const key = ["name", "title", "subject", "email"].find((k) => typeof row[k] === "string" && row[k]);
  return key ? `"${String(row[key])}"` : `${resource.singular} ini`;
}

function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportCsv(rows: Row[], slug: string) {
  const headers =
    slug === "siswa"
      ? ["Absen", "Nama", "Gender", "Kelompok", "NIS", "Telepon", "Email"]
      : ["Tanggal", "Nama", "Jumlah", "Keterangan"];
  const lines =
    slug === "siswa"
      ? rows.map((row) => [
          row.absen ?? "",
          row.name ?? "",
          row.genderResolved === "L" ? "Laki-laki" : row.genderResolved === "P" ? "Perempuan" : "",
          row.groupNumber ? `Kelompok ${row.groupNumber}` : "",
          row.nis ?? "",
          row.phone ?? "",
          row.email ?? "",
        ])
      : rows.map((row) => [
          row.date ? new Date(String(row.date)).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "",
          row.name ?? "",
          row.amount ?? "",
          row.note ?? "",
        ]);
  const csv = [headers, ...lines].map((line) => line.map(csvCell).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}-pplg-x3.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function GenderCell({
  row,
  disabled,
  onChange,
}: {
  row: Row;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const manual = typeof row.gender === "string" ? row.gender : "";
  const resolved = row.genderResolved as "L" | "P" | null;
  const source = row.genderSource as string;

  const autoLabel =
    source === "manual"
      ? "Otomatis (reset)"
      : resolved
        ? `Otomatis · ${resolved === "L" ? "Laki-laki" : "Perempuan"}`
        : "Otomatis · tidak terdeteksi";

  return (
    <div className="flex items-center gap-2">
      <select
        value={manual}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Gender ${String(row.name)}`}
        className={cn(
          "rounded-lg border bg-surface px-2.5 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50",
          source === "unknown" ? "border-amber-400" : "border-border"
        )}
      >
        <option value="">{autoLabel}</option>
        <option value="L">Laki-laki</option>
        <option value="P">Perempuan</option>
      </select>
      {source === "unknown" && <span className="text-xs font-medium text-amber-600">perlu dicek</span>}
      {source === "auto" && <span className="text-xs text-text-muted">ditebak</span>}
    </div>
  );
}

export function AdminClient({
  initialTab,
  allowedResourceSlugs,
}: {
  initialTab?: string;
  allowedResourceSlugs: string[];
}) {
  const visibleResources = ADMIN_RESOURCES.filter((resource) => allowedResourceSlugs.includes(resource.slug));
  const startSlug = visibleResources.some((resource) => resource.slug === initialTab)
    ? initialTab!
    : visibleResources[0].slug;

  const [slug, setSlug] = useState(startSlug);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");

  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const resource = visibleResources.find((r) => r.slug === slug) ?? visibleResources[0];

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = (await request(`/api/admin/${slug}`, "GET")) as Row[];
        if (!cancelled) {
          setRows(data);
          setError("");
        }
      } catch (loadError) {
        if (!cancelled) {
          setRows([]);
          setError(loadError instanceof Error ? loadError.message : "Gagal memuat data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, reloadKey]);

  const switchTab = (next: string) => {
    if (next === slug) return;
    setSlug(next);
    setRows([]);
    setLoading(true);
    setError("");
    setNotice(null);
    setSearch("");
    setGenderFilter("all");
    window.history.replaceState(null, "", `/admin?tab=${next}`);
  };

  const refresh = () => setReloadKey((value) => value + 1);

  const openForm = (row: Row | null) => {
    setForm(initialForm(resource, row));
    setFormError("");
    setEditing(row ?? "new");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFormError("");
    try {
      const payload: Record<string, unknown> = { ...form };
      if (resource.slug === "akun") {
        payload.permissions = (form.permissions ?? "")
          .split(",")
          .filter((permission) => DELEGABLE_ADMIN_RESOURCE_SLUGS.includes(permission));
      }
      if (editing === "new") {
        await request(`/api/admin/${slug}`, "POST", payload);
      } else {
        await request(`/api/admin/${slug}/${editing.id}`, "PATCH", payload);
      }
      setEditing(null);
      setNotice({ type: "ok", text: "Tersimpan." });
      refresh();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await request(`/api/admin/${slug}/${deleting.id}`, "DELETE");
      setDeleting(null);
      setNotice({ type: "ok", text: "Dihapus." });
      refresh();
    } catch (deleteError) {
      setDeleting(null);
      setNotice({ type: "error", text: deleteError instanceof Error ? deleteError.message : "Gagal menghapus." });
    } finally {
      setSaving(false);
    }
  };

  const changeGender = async (row: Row, value: string) => {
    setBusyId(row.id);
    try {
      await request(`/api/admin/siswa/${row.id}`, "PATCH", { gender: value });
      refresh();
    } catch (genderError) {
      setNotice({ type: "error", text: genderError instanceof Error ? genderError.message : "Gagal mengubah gender." });
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (slug === "siswa" && genderFilter !== "all") {
        const resolved = row.genderResolved as string | null;
        if (genderFilter === "unknown" ? resolved !== null : resolved !== genderFilter) return false;
      }
      if (!q) return true;
      return Object.values(row).some((value) => String(value ?? "").toLowerCase().includes(q));
    });
  }, [rows, search, genderFilter, slug]);

  const genderCounts = useMemo(() => {
    const count = (code: string | null) => rows.filter((r) => (r.genderResolved ?? null) === code).length;
    return { L: count("L"), P: count("P"), unknown: count(null) };
  }, [rows]);

  const columns = [
    ...resource.fields
      .filter((field) => field.listed)
      .map((field) => ({
        key: field.key,
        header: field.label,
        render: (row: Row) =>
          slug === "siswa" && field.key === "gender" ? (
            <GenderCell row={row} disabled={busyId === row.id} onChange={(value) => void changeGender(row, value)} />
          ) : (
            <span className="block max-w-[16rem] truncate" title={String(row[field.key] ?? "")}>
              {formatValue(field, row[field.key])}
            </span>
          ),
      })),
    {
      key: "actions",
      header: "Aksi",
      render: (row: Row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openForm(row)}
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-background hover:text-primary"
            aria-label={`Ubah ${describeRow(resource, row)}`}
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(row)}
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-red-50 hover:text-red-600"
            aria-label={`Hapus ${describeRow(resource, row)}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const genderFilters: { value: GenderFilter; label: string; count: number }[] = [
    { value: "all", label: "Semua", count: rows.length },
    { value: "L", label: "Laki-laki", count: genderCounts.L },
    { value: "P", label: "Perempuan", count: genderCounts.P },
    { value: "unknown", label: "Perlu dicek", count: genderCounts.unknown },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Admin"
        description="Kelola semua data portal. Perubahan langsung tampil di halaman publik."
      />

      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max gap-1 rounded-xl border border-border bg-surface p-1" role="tablist" aria-label="Data">
          {visibleResources.map((item) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={item.slug === slug}
              onClick={() => switchTab(item.slug)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                item.slug === slug
                  ? "bg-primary text-white shadow-sm"
                  : "text-text-secondary hover:bg-background hover:text-text-primary"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <Card variant="default">
        <CardContent className="space-y-4">
          <p className="text-sm text-text-secondary">{resource.description}</p>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {slug === "siswa" ? (
              <div className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-background p-1" role="group" aria-label="Filter gender">
                {genderFilters.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={genderFilter === item.value}
                    onClick={() => setGenderFilter(item.value)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      genderFilter === item.value
                        ? "bg-primary text-white"
                        : "text-text-secondary hover:bg-surface hover:text-text-primary"
                    )}
                  >
                    {item.label} <span className="opacity-70">({item.count})</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-sm text-text-muted">{rows.length} data</span>
            )}

            <div className="flex flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <Input
                  placeholder="Cari..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  aria-label="Cari data"
                />
              </div>
              {(slug === "siswa" || slug === "infaq") && (
                <Button
                  variant="outline"
                  onClick={() => exportCsv(filtered, slug)}
                  disabled={filtered.length === 0}
                >
                  <Download size={16} />
                  Ekspor CSV
                </Button>
              )}
              <Button onClick={() => openForm(null)}>
                <Plus size={16} />
                Tambah {resource.singular}
              </Button>
            </div>
          </div>

          {notice && (
            <p
              role={notice.type === "error" ? "alert" : "status"}
              className={cn(
                "rounded-lg border p-3 text-sm",
                notice.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-green-200 bg-green-50 text-green-700"
              )}
            >
              {notice.text}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <Table
            columns={columns}
            data={filtered}
            keyExtractor={(row) => row.id}
            striped
            hoverable
            emptyMessage={loading ? "Memuat data..." : "Belum ada data."}
          />

          {loading && (
            <p className="flex items-center gap-2 text-sm text-text-secondary" role="status">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat data...
            </p>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={editing !== null}
        onClose={() => !saving && setEditing(null)}
        title={editing === "new" ? `Tambah ${resource.singular}` : `Ubah ${resource.singular}`}
        size="lg"
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            {resource.fields.map((field) => {
              const wide = field.type === "textarea" || field.type === "url";
              const common = {
                label: field.label,
                helperText: field.help,
                required: field.required && !(field.type === "password" && editing !== "new"),
              };
              const set = (value: string) => setForm((prev) => ({ ...prev, [field.key]: value }));

              return (
                <div key={field.key} className={wide ? "sm:col-span-2" : undefined}>
                  {field.type === "permissions" ? (
                    <fieldset className="space-y-3 rounded-xl border border-border p-4 sm:col-span-2">
                      <legend className="px-1 text-sm font-medium text-text-primary">{field.label}</legend>
                      <p className="text-xs text-text-secondary">{field.help}</p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {ADMIN_RESOURCES.filter((item) =>
                          DELEGABLE_ADMIN_RESOURCE_SLUGS.includes(item.slug)
                        ).map((item) => {
                          const selectedPermissions = (form.permissions ?? "").split(",").filter(Boolean);
                          return (
                            <label key={item.slug} className="flex items-center gap-2 text-sm text-text-primary">
                              <input
                                type="checkbox"
                                checked={selectedPermissions.includes(item.slug)}
                                disabled={form.adminAccess !== "true"}
                                onChange={(event) => {
                                  const next = new Set(selectedPermissions);
                                  if (event.target.checked) next.add(item.slug);
                                  else next.delete(item.slug);
                                  setForm((previous) => ({
                                    ...previous,
                                    permissions: [...next].join(","),
                                  }));
                                }}
                                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                              />
                              {item.label}
                            </label>
                          );
                        })}
                      </div>
                      {form.adminAccess !== "true" && (
                        <p className="text-xs text-text-muted">Aktifkan Akses Admin untuk memilih bagian.</p>
                      )}
                    </fieldset>
                  ) : field.type === "textarea" ? (
                    <Textarea {...common} value={form[field.key] ?? ""} onChange={(e) => set(e.target.value)} />
                  ) : field.type === "select" ? (
                    <Select
                      {...common}
                      options={field.options ?? []}
                      value={form[field.key] ?? ""}
                      onChange={(e) => set(e.target.value)}
                    />
                  ) : (
                    <Input
                      {...common}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={form[field.key] ?? ""}
                      onChange={(e) => set(e.target.value)}
                      autoComplete={field.type === "password" ? "new-password" : undefined}
                      min={field.type === "number" ? 0 : undefined}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {formError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Hapus data?"
        message={deleting ? `Hapus ${describeRow(resource, deleting)}? Tindakan ini tidak bisa dibatalkan.` : ""}
        confirmText="Hapus"
        variant="danger"
        loading={saving}
      />
    </div>
  );
}
