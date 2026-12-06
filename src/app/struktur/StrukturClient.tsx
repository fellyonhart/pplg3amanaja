"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Users, UserCheck, FileText, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

// Foto wali kelas menyusul; sementara pakai avatar placeholder.
const waliKelas = {
  name: "Bu Duma",
  role: "Wali Kelas",
};

interface Pengurus {
  role: string;
  name: string;
  desc: string;
  icon: typeof UserCheck;
  color: string;
}

const pemimpin: Pengurus[] = [
  { role: "Ketua Kelas", name: "Muhammad Azka Nazhir Ramadhan", desc: "Koordinasi seluruh kegiatan kelas, mewakili kelas di forum OSIS", icon: UserCheck, color: "bg-primary-light text-primary" },
  { role: "Wakil Ketua", name: "Siti Hazhira Putri", desc: "Membantu ketua, menggantikan ketua saat berhalangan, koordinator acara", icon: Users, color: "bg-secondary-light text-secondary" },
];

const sekretaris: Pengurus[] = [
  { role: "Sekretaris", name: "Raysha Putri Kirana", desc: "Mencatat hasil rapat, mengelola administrasi kelas, surat-menyurat", icon: FileText, color: "bg-amber-100 text-amber-700" },
  { role: "Sekretaris", name: "Muhamad Frasya Raffadila", desc: "Mencatat hasil rapat, mengelola administrasi kelas, surat-menyurat", icon: FileText, color: "bg-amber-100 text-amber-700" },
];

function PengurusCard({ p }: { p: Pengurus }) {
  return (
    <Card variant="hover" className="flex flex-col">
      <CardContent className="flex-1 flex flex-col items-center text-center p-6 space-y-4">
        <div className={cn("w-20 h-20 rounded-full flex items-center justify-center", p.color)}>
          <p.icon size={32} aria-hidden="true" />
        </div>
        <div>
          <h4 className="text-lg font-semibold text-text-primary">{p.name}</h4>
          <p className="text-sm font-medium text-primary">{p.role}</p>
        </div>
        <p className="text-sm text-text-secondary">{p.desc}</p>
      </CardContent>
    </Card>
  );
}

export function StrukturClient() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-6 text-center">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Struktur Kelas</h1>
          <p className="mt-1 text-text-secondary">Pengurus kelas PPLG X-3 periode 2024/2025</p>
        </div>

        {/* Paling atas: wali kelas (foto menyusul, sementara placeholder) */}
        <div className="flex justify-center">
          <Card variant="hover" className="w-full max-w-sm">
            <CardContent className="flex flex-col items-center space-y-4 p-6 text-center">
              <div className="w-24 h-24 rounded-full flex items-center justify-center bg-primary-light text-primary">
                <UserRound size={44} aria-hidden="true" />
              </div>
              <div>
                <h4 className="text-xl font-semibold text-text-primary">{waliKelas.name}</h4>
                <p className="text-sm font-medium text-primary">{waliKelas.role}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kedua: ketua kelas dan wakil */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {pemimpin.map((p) => (
            <PengurusCard key={p.role} p={p} />
          ))}
        </div>

        {/* Bawahnya: sekretaris */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {sekretaris.map((p) => (
            <PengurusCard key={p.name} p={p} />
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
