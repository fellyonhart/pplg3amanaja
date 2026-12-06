"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { AppLayout } from "@/components/layout/AppLayout";
import { 
  PageHeader, 
  SummaryCard, 
  QuickLink, 
  Card, 
  CardContent,
  PageWrapper,
  StaggerContainer,
  HoverLift,
  ScrollReveal
} from "@/components/ui";
import Image from "next/image";
import { ChevronRight, Calendar, Users, Images, ClipboardList, CheckCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { hasAdminDashboardAccess } from "@/lib/admin-access";

interface DashboardClientProps {
  session?: {
    user: {
      name?: string | null;
      role: string;
      email?: string | null;
      isMasterAdmin?: boolean;
      adminAccess?: boolean;
      permissions?: string[];
    };
  } | null;
}

interface DashboardStats {
  totalStudents: number;
  upcomingTasks: number;
  recentGallery: Array<{ id: string; title: string; imageUrl: string; description?: string }>;
  totalInfaq: number;
}

interface RecentTask {
  id: string;
  title: string;
  groupName: string;
  deadline: string;
  status: "SELESAI" | "BELUM" | "PROSES";
}

export function DashboardClient({ session: sessionProp }: DashboardClientProps) {
  const { data: liveSession } = useSession();
  const session = sessionProp ?? liveSession;
  const userName = session?.user?.name || "Pengunjung";
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const response = await fetch("/api/dashboard");
        if (!response.ok) {
          throw new Error("Gagal memuat data dashboard.");
        }

        const data: {
          stats: DashboardStats;
          recentTasks: RecentTask[];
        } = await response.json();
        setStats(data.stats);
        setRecentTasks(data.recentTasks);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Gagal memuat data dashboard.";
        setLoadError(message);
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const summaryCards = [
    { title: "Total Siswa", value: (stats?.totalStudents ?? 0).toString(), icon: "Users", href: "/siswa", color: "primary" as const },
    { title: "Tugas Mendatang", value: (stats?.upcomingTasks ?? 0).toString(), icon: "ClipboardList", href: "/tugas-kelompok", color: "secondary" as const },
    { title: "Galeri Terbaru", value: (stats?.recentGallery.length ?? 0).toString(), icon: "Images", href: "/galeri", color: "accent" as const },
    { title: "Total Infaq", value: `Rp ${(stats?.totalInfaq ?? 0).toLocaleString("id-ID")}`, icon: "Wallet", href: "/infaq", color: "purple" as const },
  ];

  const allQuickLinks = [
    { name: "Jadwal", href: "/jadwal", icon: "Calendar" },
    { name: "Kelompok", href: "/kelompok-bertiga", icon: "Users" },
    { name: "Siswa", href: "/siswa", icon: "GraduationCap" },
    { name: "Galeri", href: "/galeri", icon: "Images" },
    { name: "Tugas", href: "/tugas-kelompok", icon: "ClipboardList" },
    { name: "Karya", href: "/karya", icon: "FolderOpen" },
    { name: "Struktur", href: "/struktur", icon: "Users" },
    { name: "Infaq", href: "/infaq", icon: "Wallet" },
  ];

  const adminQuickLinks = [
    { name: "Dashboard Admin", href: "/admin", icon: "ShieldCheck" },
    ...allQuickLinks,
  ];

  const quickLinks =
    session?.user && hasAdminDashboardAccess(session.user) ? adminQuickLinks : allQuickLinks;

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-pulse">
          <PageHeader title="Dashboard" description="Memuat data..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-border rounded-2xl" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageWrapper delay={0.1}>
        <StaggerContainer stagger={0.1} delay={0.2}>
          <div className="space-y-6">
            <PageHeader
              title="Dashboard"
              description={`Selamat datang, ${userName}! Berikut ringkasan kelas PPLG X-3.`}
            />
            {loadError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {loadError}
              </p>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryCards.map((card, index) => (
                <HoverLift key={index} lift={-4} scale={1.01}>
                  <SummaryCard {...card} />
                </HoverLift>
              ))}
            </div>

            {/* Quick Links & Recent Items */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Links */}
              {quickLinks.length > 0 && (
                <ScrollReveal delay={0.3}>
                  <div className="lg:col-span-1">
                    <Card variant="hover">
                      <CardContent className="space-y-4">
                        <h3 className="text-lg font-semibold text-text-primary">Akses Cepat</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {quickLinks.map((link, index) => (
                            <HoverLift key={index} lift={-2} scale={1.01}>
                              <QuickLink {...link} />
                            </HoverLift>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollReveal>
              )}

              {/* Recent Gallery & Tasks */}
              <div className={`${quickLinks.length > 0 ? "lg:col-span-2" : "lg:col-span-3"} space-y-6`}>
                {/* Recent Gallery */}
                <ScrollReveal delay={0.4}>
                  <Card variant="hover">
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-text-primary">Galeri Terbaru</h3>
                        <a href="/galeri" className="text-sm text-primary hover:text-primary-hover font-medium flex items-center gap-1">
                          Lihat semua <ChevronRight size={14} />
                        </a>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(stats?.recentGallery || []).slice(0, 3).map((item) => (
                          <HoverLift key={item.id} lift={-4} scale={1.02}>
                            <div className="group relative aspect-video rounded-xl overflow-hidden">
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-light to-background px-4 text-center text-text-muted"
                              >
                                <Images size={28} />
                                <span className="text-sm font-medium">{item.title}</span>
                              </div>
                              <Image
                                src={item.imageUrl}
                                alt={item.title}
                                fill
                                unoptimized
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                sizes="(max-width: 640px) 100vw, 33vw"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <div className="absolute bottom-0 left-0 right-0 p-3 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                <h4 className="font-medium text-sm">{item.title}</h4>
                              </div>
                            </div>
                          </HoverLift>
                        ))}
                        {(stats?.recentGallery || []).length < 3 && (
                          <div className="col-span-full aspect-video rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center text-text-muted">
                            <Images size={32} className="mb-2" />
                            <span>Belum ada galeri</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </ScrollReveal>

                {/* Recent Tasks */}
                <ScrollReveal delay={0.5}>
                  <Card variant="hover">
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-text-primary">Tugas Mendatang</h3>
                        <a href="/tugas-kelompok" className="text-sm text-primary hover:text-primary-hover font-medium flex items-center gap-1">
                          Lihat semua <ChevronRight size={14} />
                        </a>
                      </div>
                      <div className="space-y-3">
                        {recentTasks.length > 0 ? (
                          recentTasks.map((task) => (
                            <HoverLift key={task.id} lift={-2} scale={1.01}>
                              <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium text-text-primary truncate">{task.title}</h4>
                                  <div className="flex items-center gap-3 mt-1 text-sm text-text-muted">
                                    <span className="flex items-center gap-1">
                                      <Calendar size={14} />
                                      {new Date(task.deadline).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Users size={14} />
                                      {task.groupName}
                                    </span>
                                  </div>
                                </div>
                                <span className={cn(
                                  "px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1",
                                  task.status === "SELESAI" && "bg-green-100 text-green-700",
                                  task.status === "PROSES" && "bg-blue-100 text-blue-700",
                                  task.status === "BELUM" && "bg-amber-100 text-amber-700"
                                )}>
                                  {task.status === "SELESAI" && <CheckCircle size={10} />}
                                  {task.status === "PROSES" && <ArrowRight size={10} />}
                                  {task.status === "BELUM" && <ArrowRight size={10} />}
                                  {task.status === "SELESAI" && "Selesai"}
                                  {task.status === "PROSES" && "Proses"}
                                  {task.status === "BELUM" && "Belum"}
                                </span>
                              </div>
                            </HoverLift>
                          ))
                        ) : (
                          <div className="text-center py-8 text-text-muted">
                            <ClipboardList size={32} className="mx-auto mb-2 opacity-50" />
                            <p>Belum ada tugas</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </StaggerContainer>
      </PageWrapper>
    </AppLayout>
  );
}
