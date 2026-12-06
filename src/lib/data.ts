import { prisma } from "@/lib/prisma";
import { ScheduleTerm, TaskStatus } from "@prisma/client";
import { resolveGender } from "@/lib/gender";

/**
 * Daftar siswa dengan gender yang sudah di-resolve:
 * nilai manual dari admin dipakai dulu, kalau kosong ditebak dari nama.
 */
export async function getStudents() {
  const students = await prisma.student.findMany({
    orderBy: [{ absen: "asc" }, { name: "asc" }],
    include: { group: { select: { number: true } } },
  });

  return students.map((student) => resolveGender(student));
}

export async function getStudentGroups() {
  return prisma.studentGroup.findMany({
    orderBy: { number: "asc" },
    include: {
      students: {
        orderBy: [{ absen: "asc" }, { name: "asc" }],
        select: { id: true, name: true, absen: true },
      },
    },
  });
}

export async function getStudentById(id: string) {
  return prisma.student.findUnique({
    where: { id },
    include: { user: true, tasks: true },
  });
}

export async function getSchedules(term: ScheduleTerm, academicYear: string) {
  return prisma.schedule.findMany({
    where: { term, academicYear },
    orderBy: [
      { day: "asc" },
      { startTime: "asc" },
    ],
  });
}

export async function getGroupTasks() {
  return prisma.groupTask.findMany({
    orderBy: { deadline: "asc" },
    include: { students: { select: { id: true, name: true, absen: true } } },
  });
}

export async function getGalleryItems() {
  return prisma.galleryItem.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getKaryaItems() {
  return prisma.karya.findMany({
    orderBy: { title: "asc" },
  });
}

export async function getInfaqRecords() {
  return prisma.infaq.findMany({
    orderBy: { date: "desc" },
  });
}

export async function getDashboardStats() {
  const [totalStudents, upcomingTasks, recentGallery, totalInfaq] = await Promise.all([
    prisma.student.count(),
    prisma.groupTask.count({
      where: {
        status: { in: [TaskStatus.BELUM, TaskStatus.PROSES] },
        deadline: { gte: new Date() },
      },
    }),
    prisma.galleryItem.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.infaq.aggregate({
      _sum: { amount: true },
    }),
  ]);

  return {
    totalStudents,
    upcomingTasks,
    recentGallery,
    totalInfaq: totalInfaq._sum.amount || 0,
  };
}

export async function getRecentTasks(limit = 5) {
  return prisma.groupTask.findMany({
    take: limit,
    orderBy: { deadline: "asc" },
    where: {
      status: { in: [TaskStatus.BELUM, TaskStatus.PROSES] },
    },
  });
}

export async function getRecentGallery(limit = 3) {
  return prisma.galleryItem.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}
