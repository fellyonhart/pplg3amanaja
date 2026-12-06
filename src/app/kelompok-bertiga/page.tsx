import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminLink } from "@/components/ui/AdminLink";
import { getStudentGroups } from "@/lib/data";
import { UsersRound } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function KelompokBertigaPage() {
  const groups = await getStudentGroups();
  const totalMembers = groups.reduce((total, group) => total + group.students.length, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Kelompok Bertiga"
          description="Daftar pembagian kelompok belajar PPLG X-3."
          action={<AdminLink tab="siswa" label="Atur kelompok" />}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card variant="bordered">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary">
                <UsersRound size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-text-primary">{groups.length}</p>
                <p className="text-sm text-text-secondary">Kelompok</p>
              </div>
            </CardContent>
          </Card>
          <Card variant="bordered">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-light text-secondary">
                <UsersRound size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-text-primary">{totalMembers}</p>
                <p className="text-sm text-text-secondary">Siswa terbagi</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {groups.length === 0 ? (
          <Card variant="bordered">
            <CardContent className="py-12 text-center text-sm text-text-muted">
              Belum ada data kelompok.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {groups.map((group) => (
              <Card key={group.id} variant="hover" padding="none" className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-primary-light/40 px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">Kelompok</p>
                    <h2 className="mt-1 text-xl font-bold text-text-primary">{group.number}</h2>
                  </div>
                  <span className="rounded-full border border-primary/20 bg-surface px-3 py-1 text-xs font-medium text-primary">
                    {group.students.length}/3 anggota
                  </span>
                </div>
                <CardContent className="p-4">
                  <ul className="space-y-2">
                    {group.students.map((student, index) => (
                      <li key={student.id} className="flex items-center gap-3 rounded-xl bg-background p-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-primary shadow-sm">
                          {String(student.absen ?? index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text-primary">{student.name}</p>
                          <p className="text-xs text-text-muted">
                            {student.absen === null ? "Nomor absen belum dicatat" : `Absen ${student.absen}`}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
