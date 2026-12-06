import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { resolveGender } from "@/lib/gender";
import { DELEGABLE_ADMIN_RESOURCE_SLUGS } from "@/lib/admin-access";
import { isMasterAdminEmail } from "@/lib/admin-master";

/* -------------------------------------------------------------------------- */
/* Errors                                                                     */
/* -------------------------------------------------------------------------- */

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Data bentrok: NIS, nomor absen, email, atau jadwal yang sama sudah ada." },
        { status: 409 }
      );
    }
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
    }
    if (error.code === "P2003") {
      return NextResponse.json({ error: "Data ini masih dipakai oleh data lain." }, { status: 409 });
    }
  }

  console.error("Admin API error:", error);
  return NextResponse.json({ error: "Terjadi kesalahan di server." }, { status: 500 });
}

/* -------------------------------------------------------------------------- */
/* Parsers                                                                    */
/* -------------------------------------------------------------------------- */

type Mode = "create" | "update";
type Parser = (value: unknown, mode: Mode) => unknown;

function asTrimmedString(value: unknown) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

const text =
  (label: string, required = false): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) {
      if (required) throw new HttpError(400, `${label} wajib diisi.`);
      return null;
    }
    return s;
  };

const email =
  (label: string, required = false): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) {
      if (required) throw new HttpError(400, `${label} wajib diisi.`);
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) {
      throw new HttpError(400, `${label} tidak valid.`);
    }
    return s;
  };

const url =
  (label: string, required = false): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) {
      if (required) throw new HttpError(400, `${label} wajib diisi.`);
      return null;
    }
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("protocol");
    } catch {
      throw new HttpError(400, `${label} harus berupa link http(s) yang valid.`);
    }
    return s;
  };

const int =
  (label: string, required = false): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) {
      if (required) throw new HttpError(400, `${label} wajib diisi.`);
      return null;
    }
    const n = Number(s);
    if (!Number.isInteger(n) || n < 0) {
      throw new HttpError(400, `${label} harus berupa angka bulat (0 atau lebih).`);
    }
    return n;
  };

const date =
  (label: string): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) throw new HttpError(400, `${label} wajib diisi.`);
    const parsed = new Date(s);
    if (Number.isNaN(parsed.getTime())) throw new HttpError(400, `${label} tidak valid.`);
    return parsed;
  };

const oneOf =
  (label: string, allowed: readonly string[], required = true): Parser =>
  (value) => {
    const s = asTrimmedString(value);
    if (!s) {
      if (required) throw new HttpError(400, `${label} wajib diisi.`);
      return null;
    }
    if (!allowed.includes(s)) throw new HttpError(400, `${label} tidak valid.`);
    return s;
  };

const bool: Parser = (value) => {
  const s = asTrimmedString(value).toLowerCase();
  if (s === "" ) return false;
  if (s === "true" || s === "1" || s === "ya") return true;
  if (s === "false" || s === "0" || s === "tidak") return false;
  throw new HttpError(400, "Nilai boolean tidak valid.");
};

const permissions: Parser = (value) => {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new HttpError(400, "Daftar bagian admin tidak valid.");

  const allowed = new Set(DELEGABLE_ADMIN_RESOURCE_SLUGS);
  const values = value.filter((permission): permission is string => typeof permission === "string");
  if (values.length !== value.length || values.some((permission) => !allowed.has(permission))) {
    throw new HttpError(400, "Daftar bagian admin tidak valid.");
  }
  return [...new Set(values)];
};

const password: Parser = (value, mode) => {
  const s = typeof value === "string" ? value : "";
  if (!s) {
    if (mode === "create") throw new HttpError(400, "Password wajib diisi.");
    return "";
  }
  if (s.length < 6) throw new HttpError(400, "Password minimal 6 karakter.");
  return s;
};

/* -------------------------------------------------------------------------- */
/* Resource specs                                                             */
/* -------------------------------------------------------------------------- */

interface Delegate {
  create(args: { data: unknown }): Promise<unknown>;
  update(args: { where: { id: string }; data: unknown }): Promise<unknown>;
  delete(args: { where: { id: string } }): Promise<unknown>;
}

interface ResourceSpec {
  delegate: Delegate;
  fields: Record<string, Parser>;
  list: () => Promise<unknown[]>;
  prepare?: (mode: Mode, data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  beforeUpdate?: (id: string, data: Record<string, unknown>, actorId: string) => Promise<void>;
  beforeDelete?: (id: string, actorId: string) => Promise<void>;
}

const SPECS: Record<string, ResourceSpec> = {
  siswa: {
    delegate: prisma.student as unknown as Delegate,
    fields: {
      nis: text("NIS", true),
      absen: int("No. absen"),
      name: text("Nama", true),
      gender: oneOf("Gender", ["L", "P"], false),
      phone: text("Telepon"),
      email: email("Email"),
      groupNumber: int("Kelompok"),
    },
    async list() {
      const rows = await prisma.student.findMany({
        orderBy: [{ absen: "asc" }, { name: "asc" }],
        include: { group: { select: { number: true } } },
      });
      return rows.map((row) => ({
        ...resolveGender({
          id: row.id,
          nis: row.nis,
          absen: row.absen,
          name: row.name,
          gender: row.gender,
          phone: row.phone,
          email: row.email,
        }),
        groupNumber: row.group?.number ?? null,
      }));
    },
    async prepare(mode, data) {
      if (!("groupNumber" in data)) return data;
      const { groupNumber, ...rest } = data;
      if (groupNumber === null || groupNumber === undefined) {
        return mode === "update" ? { ...rest, group: { disconnect: true } } : rest;
      }
      return {
        ...rest,
        group: {
          connectOrCreate: {
            where: { number: groupNumber as number },
            create: { number: groupNumber as number },
          },
        },
      };
    },
  },

  jadwal: {
    delegate: prisma.schedule as unknown as Delegate,
    fields: {
      academicYear: (value) => {
        const s = asTrimmedString(value);
        if (!/^\d{4}-\d{4}$/.test(s)) throw new HttpError(400, "Tahun ajaran harus berformat 2026-2027.");
        return s;
      },
      term: oneOf("Semester", ["GANJIL", "GENAP"]),
      day: text("Hari", true),
      subject: text("Mata pelajaran", true),
      room: text("Ruang"),
      teacher: text("Guru"),
      startTime: text("Jam mulai", true),
      endTime: text("Jam selesai", true),
    },
    list: () =>
      prisma.schedule.findMany({
        orderBy: [{ academicYear: "desc" }, { term: "asc" }, { day: "asc" }, { startTime: "asc" }],
      }),
  },

  tugas: {
    delegate: prisma.groupTask as unknown as Delegate,
    fields: {
      title: text("Judul", true),
      description: text("Deskripsi"),
      deadline: date("Deadline"),
      status: oneOf("Status", ["BELUM", "PROSES", "SELESAI"]),
      groupName: text("Kelompok", true),
    },
    list: () => prisma.groupTask.findMany({ orderBy: { deadline: "desc" } }),
  },

  galeri: {
    delegate: prisma.galleryItem as unknown as Delegate,
    fields: {
      title: text("Judul", true),
      imageUrl: url("Link gambar", true),
      description: text("Deskripsi"),
    },
    list: () => prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } }),
  },

  karya: {
    delegate: prisma.karya as unknown as Delegate,
    fields: {
      title: text("Judul", true),
      author: text("Pembuat", true),
      imageUrl: url("Link gambar", true),
      link: url("Link karya"),
      description: text("Deskripsi"),
    },
    list: () => prisma.karya.findMany({ orderBy: { title: "asc" } }),
  },

  infaq: {
    delegate: prisma.infaq as unknown as Delegate,
    fields: {
      name: text("Nama", true),
      amount: int("Jumlah", true),
      date: date("Tanggal"),
      note: text("Catatan"),
    },
    list: () => prisma.infaq.findMany({ orderBy: { date: "desc" } }),
  },

  akun: {
    delegate: prisma.user as unknown as Delegate,
    fields: {
      name: text("Nama", true),
      email: email("Email", true),
      role: oneOf("Peran", ["ADMIN", "GURU", "SISWA"]),
      adminAccess: bool,
      permissions,
      password,
    },
    list: () =>
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          adminAccess: true,
          permissions: true,
          createdAt: true,
        },
      }),
    async prepare(_mode, data) {
      const { password: plain, ...rest } = data;
      const accessData = {
        ...rest,
        permissions: rest.adminAccess === true ? rest.permissions : [],
      };
      if (typeof plain === "string" && plain !== "") {
        return { ...accessData, passwordHash: await bcrypt.hash(plain, 10) };
      }
      return accessData;
    },
    async beforeUpdate(id, data, actorId) {
      const target = await prisma.user.findUnique({
        where: { id },
        select: { email: true, role: true, adminAccess: true, permissions: true },
      });
      if (target && isMasterAdminEmail(target.email)) {
        const requestedPermissions = Array.isArray(data.permissions)
          ? data.permissions.filter((permission): permission is string => typeof permission === "string")
          : null;
        const permissionsChanged = requestedPermissions !== null &&
          (requestedPermissions.length !== target.permissions.length ||
            target.permissions.some((permission) => !requestedPermissions.includes(permission)));
        const masterAccessChanged =
          ("email" in data && String(data.email).trim().toLowerCase() !== target.email.toLowerCase()) ||
          ("role" in data && data.role !== target.role) ||
          ("adminAccess" in data && data.adminAccess !== target.adminAccess) ||
          permissionsChanged;
        if (masterAccessChanged) {
          throw new HttpError(400, "Email dan hak akses admin utama tidak dapat diubah.");
        }
      }
      if (id === actorId && "role" in data && data.role !== "ADMIN") {
        throw new HttpError(400, "Kamu tidak bisa menurunkan peran akunmu sendiri.");
      }
    },
    async beforeDelete(id, actorId) {
      if (id === actorId) {
        throw new HttpError(400, "Kamu tidak bisa menghapus akunmu sendiri.");
      }
      // Lepas relasi siswa dulu supaya akun bisa dihapus tanpa menghapus data siswa.
      await prisma.student.updateMany({ where: { userId: id }, data: { userId: null } });
    },
  },
};

function getSpec(slug: string) {
  if (!Object.prototype.hasOwnProperty.call(SPECS, slug)) {
    throw new HttpError(404, "Resource tidak ditemukan.");
  }
  return SPECS[slug];
}

function parseBody(spec: ResourceSpec, body: unknown, mode: Mode) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Data yang dikirim tidak valid.");
  }

  const input = body as Record<string, unknown>;
  const data: Record<string, unknown> = {};

  for (const [key, parse] of Object.entries(spec.fields)) {
    if (mode === "create" || key in input) {
      data[key] = parse(input[key], mode);
    }
  }

  return data;
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export async function listRecords(slug: string) {
  return getSpec(slug).list();
}

export async function createRecord(slug: string, body: unknown) {
  const spec = getSpec(slug);
  const data = parseBody(spec, body, "create");
  const prepared = spec.prepare ? await spec.prepare("create", data) : data;
  await spec.delegate.create({ data: prepared });
}

export async function updateRecord(slug: string, id: string, body: unknown, actorId: string) {
  const spec = getSpec(slug);
  const data = parseBody(spec, body, "update");
  if (spec.beforeUpdate) await spec.beforeUpdate(id, data, actorId);
  const prepared = spec.prepare ? await spec.prepare("update", data) : data;
  await spec.delegate.update({ where: { id }, data: prepared });
}

export async function deleteRecord(slug: string, id: string, actorId: string) {
  const spec = getSpec(slug);
  if (spec.beforeDelete) await spec.beforeDelete(id, actorId);
  await spec.delegate.delete({ where: { id } });
}
