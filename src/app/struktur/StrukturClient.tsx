"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Users, UserCheck, FileText, Wallet, Megaphone, Calendar, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const pengurus = [
  { role: "Ketua Kelas", name: "Muhammad Azka Nazhir Ramadhan", desc: "Koordinasi seluruh kegiatan kelas, mewakili kelas di forum OSIS", icon: UserCheck, color: "bg-primary-light text-primary" },
  { role: "Wakil Ketua", name: "Siti Hazhira Putri", desc: "Membantu ketua, menggantikan ketua saat berhalangan, koordinator acara", icon: Users, color: "bg-secondary-light text-secondary" },
  { role: "Sekretaris", name: "Raysha Putri Kirana", desc: "Mencatat hasil rapat, mengelola administrasi kelas, surat-menyurat", icon: FileText, color: "bg-amber-100 text-amber-700" },
  { role: "Sekretaris", name: "Muhamad Frasya Raffadila", desc: "Mencatat hasil rapat, mengelola administrasi kelas, surat-menyurat", icon: FileText, color: "bg-amber-100 text-amber-700" },
  { role: "Bendahara", name: "Dewi Sartika", desc: "Mengelola keuangan kelas, infaq, dana kegiatan, laporan keuangan bulanan", icon: Wallet, color: "bg-green-100 text-green-700" },
  { role: "Ketua Acara", name: "Eko Prasetyo", desc: "Merencanakan dan mengkoordinasikan seluruh kegiatan kelas (studi banding, wisuda, dll)", icon: Calendar, color: "bg-purple-100 text-purple-700" },
  { role: "Ketua Keamanan", name: "Fitri Handayani", desc: "Menjaga keamanan dan ketertiban kelas, absensi, fasilitas ruang kelas", icon: Shield, color: "bg-red-100 text-red-700" },
  { role: "Ketua Kebersihan", name: "Gunawan Wibowo", desc: "Mengkoordinasikan jaga kebersihan kelas, lab komputer, dan lingkungan sekitar", icon: Users, color: "bg-blue-100 text-blue-700" },
  { role: "Ketua Rohani", name: "Hana Kirana", desc: "Mengkoordinasikan kegiatan keagamaan, doa bersama, tausiyah, infaq yatim", icon: Megaphone, color: "bg-indigo-100 text-indigo-700" },
];

export function StrukturClient() {
  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl">
        <PageHeader
          title="Struktur Kelas"
          description="Pengurus kelas PPLG X-3 periode 2024/2025"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pengurus.map((p, index) => (
            <Card key={index} variant="hover" className="flex flex-col">
              <CardContent className="flex-1 flex flex-col items-center text-center p-6 space-y-4">
                <div className={cn("w-20 h-20 rounded-full flex items-center justify-center", p.color)}>
                  <p.icon size={32} />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-text-primary">{p.name}</h4>
                  <p className="text-sm font-medium text-primary">{p.role}</p>
                </div>
                <p className="text-sm text-text-secondary">{p.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card variant="bordered">
          <CardContent>
            <h3 className="font-semibold text-text-primary mb-3">Tugas Umum Pengurus Kelas</h3>
            <ul className="space-y-2 text-text-secondary">
              <li className="flex items-start gap-2">• Mengkoordinasikan kegiatan intra dan ekstrakurikuler kelas</li>
              <li className="flex items-start gap-2">• Menjaga keharmonisan dan solidaritas antar siswa</li>
              <li className="flex items-start gap-2">• Membantu wali kelas dalam administrasi dan disiplin</li>
              <li className="flex items-start gap-2">• Merencanakan program kerja bulanan dan semesteran</li>
              <li className="flex items-start gap-2">• Mengelola dana kelas dengan transparan dan bertanggung jawab</li>
              <li className="flex items-start gap-2">• Menjembatani komunikasi antara siswa, guru, dan orang tua</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
