/**
 * Definisi resource untuk Dashboard Admin (aman dipakai di client maupun server:
 * tidak ada import Prisma di sini).
 */

export type AdminFieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "date"
  | "email"
  | "url"
  | "password"
  | "permissions";

export interface AdminFieldOption {
  value: string;
  label: string;
}

export interface AdminField {
  key: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  options?: AdminFieldOption[];
  placeholder?: string;
  help?: string;
  defaultValue?: string;
  /** Tampil sebagai kolom di tabel. */
  listed?: boolean;
}

export interface AdminResource {
  slug: string;
  label: string;
  singular: string;
  description: string;
  fields: AdminField[];
}

const IMAGE_HELP = "Link gambar (https://...).";

export const ADMIN_RESOURCES: AdminResource[] = [
  {
    slug: "siswa",
    label: "Siswa",
    singular: "siswa",
    description:
      "Gender ditebak otomatis dari nama. Kalau salah, ubah langsung di kolom Gender; pilih \"Otomatis\" untuk mengembalikan ke tebakan.",
    fields: [
      { key: "absen", label: "No. Absen", type: "number", listed: true, placeholder: "1" },
      { key: "name", label: "Nama", type: "text", required: true, listed: true, placeholder: "Nama lengkap" },
      { key: "nis", label: "NIS", type: "text", required: true, listed: true },
      {
        key: "gender",
        label: "Gender",
        type: "select",
        listed: true,
        defaultValue: "",
        options: [
          { value: "", label: "Otomatis (tebak dari nama)" },
          { value: "L", label: "Laki-laki" },
          { value: "P", label: "Perempuan" },
        ],
      },
      { key: "groupNumber", label: "Kelompok", type: "number", listed: true, help: "Nomor kelompok; kosongkan kalau belum ada." },
      { key: "phone", label: "Telepon", type: "text" },
      { key: "email", label: "Email", type: "email" },
    ],
  },
  {
    slug: "jadwal",
    label: "Jadwal",
    singular: "jadwal",
    description: "Jadwal pelajaran per tahun ajaran dan semester.",
    fields: [
      { key: "academicYear", label: "Tahun Ajaran", type: "text", required: true, defaultValue: "2026-2027", listed: true, placeholder: "2026-2027" },
      {
        key: "term",
        label: "Semester",
        type: "select",
        required: true,
        defaultValue: "GANJIL",
        listed: true,
        options: [
          { value: "GANJIL", label: "Ganjil" },
          { value: "GENAP", label: "Genap" },
        ],
      },
      { key: "day", label: "Hari", type: "text", required: true, listed: true, placeholder: "Senin", help: "Tulis sama seperti data yang sudah ada." },
      { key: "subject", label: "Mata Pelajaran", type: "text", required: true, listed: true },
      { key: "startTime", label: "Mulai", type: "text", required: true, listed: true, placeholder: "07:00" },
      { key: "endTime", label: "Selesai", type: "text", required: true, listed: true, placeholder: "08:30" },
      { key: "room", label: "Ruang", type: "text" },
      { key: "teacher", label: "Guru", type: "text" },
    ],
  },
  {
    slug: "tugas",
    label: "Tugas",
    singular: "tugas",
    description: "Tugas kelompok beserta status dan deadline.",
    fields: [
      { key: "title", label: "Judul", type: "text", required: true, listed: true },
      { key: "groupName", label: "Kelompok", type: "text", required: true, listed: true },
      { key: "deadline", label: "Deadline", type: "date", required: true, listed: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        defaultValue: "BELUM",
        listed: true,
        options: [
          { value: "BELUM", label: "Belum" },
          { value: "PROSES", label: "Proses" },
          { value: "SELESAI", label: "Selesai" },
        ],
      },
      { key: "description", label: "Deskripsi", type: "textarea" },
    ],
  },
  {
    slug: "galeri",
    label: "Galeri",
    singular: "foto galeri",
    description: "Foto kegiatan kelas.",
    fields: [
      { key: "title", label: "Judul", type: "text", required: true, listed: true },
      { key: "imageUrl", label: "Link Gambar", type: "url", required: true, listed: true, help: IMAGE_HELP },
      { key: "description", label: "Deskripsi", type: "textarea" },
    ],
  },
  {
    slug: "karya",
    label: "Karya",
    singular: "karya",
    description: "Karya dan proyek siswa.",
    fields: [
      { key: "title", label: "Judul", type: "text", required: true, listed: true },
      { key: "author", label: "Pembuat", type: "text", required: true, listed: true },
      { key: "imageUrl", label: "Link Gambar", type: "url", required: true, help: IMAGE_HELP },
      { key: "link", label: "Link Karya", type: "url", listed: true },
      { key: "description", label: "Deskripsi", type: "textarea" },
    ],
  },
  {
    slug: "infaq",
    label: "Infaq",
    singular: "catatan infaq",
    description: "Catatan infaq kelas.",
    fields: [
      { key: "name", label: "Nama", type: "text", required: true, listed: true },
      { key: "amount", label: "Jumlah (Rp)", type: "number", required: true, listed: true },
      { key: "date", label: "Tanggal", type: "date", required: true, listed: true },
      { key: "note", label: "Catatan", type: "text", listed: true },
    ],
  },
  {
    slug: "akun",
    label: "Akun",
    singular: "akun",
    description: "Akun login dan hak akses admin per bagian. Pengaturan hak akses hanya tersedia untuk admin utama.",
    fields: [
      { key: "name", label: "Nama", type: "text", required: true, listed: true },
      { key: "email", label: "Email", type: "email", required: true, listed: true },
       {
         key: "role",
         label: "Peran",
         type: "select",
         required: true,
         defaultValue: "SISWA",
         listed: true,
         options: [
           { value: "ADMIN", label: "Admin" },
           { value: "GURU", label: "Guru" },
           { value: "SISWA", label: "Siswa" },
         ],
       },
       {
         key: "adminAccess",
         label: "Akses Admin",
         type: "select",
         defaultValue: "false",
         listed: true,
         options: [
           { value: "false", label: "Tidak" },
           { value: "true", label: "Ya" },
         ],
         help: "Aktifkan akses, lalu pilih bagian yang boleh dikelola.",
       },
       {
         key: "permissions",
         label: "Bagian yang dapat dikelola",
         type: "permissions",
         listed: true,
         help: "Setiap bagian yang dipilih memberi akses lihat, tambah, ubah, dan hapus.",
       },
       { key: "password", label: "Password", type: "password", help: "Minimal 6 karakter. Saat mengubah akun, kosongkan kalau tidak ingin mengganti." },
    ],
  },
];

export function getAdminResource(slug: string) {
  return ADMIN_RESOURCES.find((resource) => resource.slug === slug);
}
