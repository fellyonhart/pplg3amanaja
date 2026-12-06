import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  Images,
  Info,
  Users,
  UsersRound,
  Wallet,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";

const sections = [
  { name: "Siswa", desc: "Daftar siswa, filter laki-laki / perempuan.", href: "/siswa", icon: GraduationCap },
  { name: "Kelompok", desc: "Pembagian kelompok belajar bertiga.", href: "/kelompok-bertiga", icon: UsersRound },
  { name: "Jadwal", desc: "Jadwal pelajaran per hari dan semester.", href: "/jadwal", icon: Calendar },
  { name: "Tugas", desc: "Tugas kelompok dan statusnya.", href: "/tugas-kelompok", icon: ClipboardList },
  { name: "Karya", desc: "Proyek dan karya siswa.", href: "/karya", icon: FolderOpen },
  { name: "Galeri", desc: "Dokumentasi kegiatan kelas.", href: "/galeri", icon: Images },
  { name: "Struktur", desc: "Susunan pengurus kelas.", href: "/struktur", icon: Users },
  { name: "Tentang", desc: "Tentang kelas dan jurusan PPLG.", href: "/tentang", icon: Info },
  { name: "Infaq", desc: "Rekap infaq kelas.", href: "/infaq", icon: Wallet },
];

export default function HomePage() {
  return (
    <AppLayout>
      <section className="rounded-3xl border border-border bg-gradient-to-br from-primary-light/70 via-surface to-surface px-6 py-14 text-center sm:px-12 sm:py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface px-4 py-1.5 text-sm font-medium text-primary">
          <GraduationCap size={16} aria-hidden="true" />
          Portal Kelas PPLG X-3
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight text-text-primary sm:text-5xl">
          Semua informasi kelas, dalam satu tempat
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-text-secondary">
          Lihat jadwal, tugas, kelompok, karya, dan galeri kelas PPLG X-3. Tidak perlu login.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
          >
            Lihat Dashboard
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/siswa"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-6 py-3 font-medium text-text-primary transition-colors hover:bg-background"
          >
            Daftar Siswa
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-6 text-2xl font-bold text-text-primary">Jelajahi</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <item.icon size={22} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-text-primary">{item.name}</span>
                <span className="mt-0.5 block text-sm text-text-secondary">{item.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
