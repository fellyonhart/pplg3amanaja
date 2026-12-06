"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { BookOpen, Target, Award, Users, Code, Globe } from "lucide-react";

export function TentangClient() {
  const programPPLG = [
    {
      title: "Pemrograman Dasar",
      desc: "Algoritma, struktur data, logika pemrograman dengan Python, JavaScript, dan C++",
      icon: Code,
    },
    {
      title: "Pemrograman Web",
      desc: "HTML, CSS, JavaScript, React, Next.js, Node.js, database, dan deployment",
      icon: Globe,
    },
    {
      title: "Basis Data",
      desc: "Desain database, SQL, MySQL, PostgreSQL, normalisasi, dan optimasi query",
      icon: BookOpen,
    },
    {
      title: "Jaringan Komputer",
      desc: "Konfigurasi router, switch, IP addressing, keamanan jaringan, dan troubleshooting",
      icon: Users,
    },
    {
      title: "Sistem Operasi & Server",
      desc: "Linux (Ubuntu/CentOS), web server (Nginx/Apache), container (Docker), CI/CD",
      icon: Target,
    },
    {
      title: "Proyek Akhir & PKL",
      desc: "Aplikasi nyata untuk industri, magang di perusahaan teknologi, sertifikasi kompetensi",
      icon: Award,
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl">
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
                program keahlian di SMK yang berfokus pada pengembangan software, aplikasi web, mobile,
                dan game development. Kelas ini didampingi oleh guru-guru berpengalaman di bidang TI.
              </p>
              <p>
                Siswa belajar mulai dari dasar algoritma dan pemrograman, hingga membangun aplikasi
                full-stack yang siap deploy. Kurikulum disesuaikan dengan kebutuhan industri 4.0.
              </p>
              <p>
                Kelas ini memiliki 10 siswa aktif yang terbagi dalam beberapa tim project untuk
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
                Menjadi kelas unggulan dalam menghasilkan lulusan kompeten di bidang pengembangan
                perangkat lunak dan gim, berkarakter, dan siap bersaing di era digital.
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
                <li className="flex items-center gap-2">🤝 Membangun kerjasama dengan industri (DUDI) untuk PKL dan lowongan kerja</li>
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
              <dd className="text-text-primary font-medium">Bpk. Ahmad Fauzi, S.Kom</dd>
              <dt className="text-text-secondary">Jumlah Siswa</dt>
              <dd className="text-text-primary font-medium">10 Siswa</dd>
              <dt className="text-text-secondary">Ruang Kelas</dt>
              <dd className="text-text-primary font-medium">Lab Komputer 2</dd>
              <dt className="text-text-secondary">Jam Pelajaran</dt>
              <dd className="text-text-primary font-medium">Senin - Jumat, 07:00 - 13:30</dd>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
