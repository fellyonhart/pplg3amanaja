"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { BookOpen, Target, Award, Users, Code, Globe } from "lucide-react";

export function TentangClient() {
  const programPPLG = [
    {
      title: "Pemrograman Dasar",
      desc: "Algoritma, struktur data, logika pemrograman dengan Python, JavaScript",
      icon: Code,
    },
    {
      title: "Pemrograman Web",
      desc: "HTML, CSS, JavaScript,  dan deployment",
      icon: Globe,
    },
  
  ];

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader
          title="Tentang Kelas PPLG X-3"
          description="Profil, visi, misi, dan program keahlian Pengembangan Perangkat Lunak dan Gim"
        />

        {/* Profil Kelas */}
        <Card variant="hover">
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold text-text-primary">Profil Kelas</h3>
            <div className="prose text-text-secondary space-y-3">
              <p>
                Kelas <strong>PPLG X-3</strong> (Pengembangan Perangkat Lunak dan Gim) adalah salah satu kelas
                program keahlian di SMK yang berfokus pada pengembangan software yang nanti dikelas 11 akan memilih arah keahlian yang akan di dalami seperti aplikasi web, mobile,
                dan game development. Kelas ini didampingi oleh guru-guru berpengalaman di bidang TI.
              </p>
              <p>

              </p>
              <p>
                Kelas ini memiliki 36 siswa aktif yang terbagi dalam beberapa tim project untuk
                mengerjakan tugas kelompok dan proyek akhir.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="hover">
            <CardContent className="space-y-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
                <Target className="h-5 w-5 text-primary" />
                Visi
              </h3>
              <p className="text-text-secondary">
                Menjadi kelas unggulan dalam pengembangan perangkat lunak dan gim, menghasilkan lulusan yang kompeten, kreatif, dan siap menghadapi tantangan industri teknologi.
              </p>
            </CardContent>
          </Card>

          <Card variant="hover">
            <CardContent className="space-y-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
                <Award className="h-5 w-5 text-secondary" />
                Misi
              </h3>
              <ul className="space-y-2 text-text-secondary">
                <li className="flex items-center gap-2">🎯 Menyelenggarakan pembelajaran berbasis proyek (Project-Based Learning)</li>
                <li className="flex items-center gap-2">🏆 Mengembangkan bakat siswa melalui lomba pemrograman dan hackathon</li>
                <li className="flex items-center gap-2">📚 Menguatkan literasi digital dan soft skill (komunikasi, tim, problem solving)</li>
                <li className="flex items-center gap-2">💡 Menciptakan inovasi teknologi yang bermanfaat bagi masyarakat</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Program PPLG */}
        <Card variant="hover">
          <CardContent className="space-y-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
              <Code className="h-5 w-5 text-primary" />
              Program Keahlian PPLG
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {programPPLG.map((item, index) => (
                <div key={index} className="p-4 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary-light text-primary flex items-center justify-center mb-3">
                    <item.icon size={24} />
                  </div>
                  <h4 className="font-semibold text-text-primary mb-1">{item.title}</h4>
                  <p className="text-sm text-text-secondary">{item.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Info Tambahan */}
        <Card variant="bordered">
          <CardContent className="space-y-3">
            <h3 className="font-semibold text-text-primary">Informasi Kelas</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <dt className="text-text-secondary">Wali Kelas</dt>
              <dd className="text-text-primary font-medium">Bu Duma</dd>
              <dt className="text-text-secondary">Jumlah Siswa</dt>
              <dd className="text-text-primary font-medium">36 Siswa</dd>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
