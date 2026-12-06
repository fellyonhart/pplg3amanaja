import { PrismaClient, Role, ScheduleTerm, TaskStatus } from "@prisma/client";
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import studentsData from "./data/siswa.json";
import groupsData from "./data/kelompok-bertiga.json";
import scheduleData from "./data/jadwal.json";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

type SchedulePeriod = {
  time: string;
  subject: string;
  room?: string;
  teacher?: string;
};

function buildScheduleRows(
  term: ScheduleTerm,
  days: Record<string, SchedulePeriod[]>
) {
  return Object.entries(days).flatMap(([day, periods]) =>
    periods.map((period) => {
      const [startTime, endTime] = period.time.split("-");
      if (!startTime || !endTime) {
        throw new Error(`Invalid schedule time: ${period.time}`);
      }

      return {
        academicYear: scheduleData.tahunAjaran,
        term,
        day,
        startTime,
        endTime,
        subject: period.subject,
        room: period.room ?? null,
        teacher: period.teacher ?? null,
      };
    })
  );
}

if (new Set(studentsData.siswa.map((student) => student.nisn)).size !== studentsData.siswa.length) {
  throw new Error("Student NISN values must be unique");
}

if (new Set(studentsData.siswa.map((student) => student.nama)).size !== studentsData.siswa.length) {
  throw new Error("Student names must be unique to match group members");
}

if (new Set(groupsData.kelompok.map((group) => group.nomor)).size !== groupsData.kelompok.length) {
  throw new Error("Group numbers must be unique");
}

const studentsByName = new Map(studentsData.siswa.map((student) => [student.nama, student]));
const groupNumberByNisn = new Map<string, number>();

for (const group of groupsData.kelompok) {
  if (group.anggota.length !== 3) {
    throw new Error(`Group ${group.nomor} must contain exactly three students`);
  }

  for (const name of group.anggota) {
    const student = studentsByName.get(name);
    if (!student) {
      throw new Error(`Group ${group.nomor} references unknown student "${name}"`);
    }
    if (groupNumberByNisn.has(student.nisn)) {
      throw new Error(`Student "${name}" is assigned to more than one group`);
    }
    groupNumberByNisn.set(student.nisn, group.nomor);
  }
}

if (groupNumberByNisn.size !== studentsData.siswa.length) {
  throw new Error("Every student must be assigned to exactly one group");
}

const schedules = [
  ...buildScheduleRows(ScheduleTerm.GANJIL, scheduleData.jadwal.GANJIL),
  ...buildScheduleRows(ScheduleTerm.GENAP, scheduleData.jadwal.GENAP),
];

const scheduleKeys = schedules.map(
  (schedule) => `${schedule.academicYear}|${schedule.term}|${schedule.day}|${schedule.startTime}`
);
if (new Set(scheduleKeys).size !== scheduleKeys.length) {
  throw new Error("Schedule start times must be unique for each day, term, and academic year");
}

async function main() {
  console.log("🌱 Starting database seed...");

  const passwordHash = await bcrypt.hash("password123", 12);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@pplgx3.local" },
    update: { passwordHash },
    create: {
      email: "admin@pplgx3.local",
      passwordHash,
      name: "Admin PPLG X-3",
      role: Role.ADMIN,
    },
  });
  console.log("✅ Admin user created:", admin.email);

  for (const group of groupsData.kelompok) {
    await prisma.studentGroup.upsert({
      where: { number: group.nomor },
      update: {},
      create: { number: group.nomor },
    });
  }

  const seededGroups = await prisma.studentGroup.findMany({
    select: { id: true, number: true },
  });
  const groupIdByNumber = new Map(seededGroups.map((group) => [group.number, group.id]));

  for (const student of studentsData.siswa) {
    const groupNumber = groupNumberByNisn.get(student.nisn);
    const groupId = groupNumber === undefined ? undefined : groupIdByNumber.get(groupNumber);
    if (!groupId) {
      throw new Error(`Group ${groupNumber ?? "unknown"} was not created for ${student.nama}`);
    }

    await prisma.student.upsert({
      where: { nis: student.nisn },
      update: {
        absen: student.absen,
        name: student.nama,
        groupId,
      },
      create: {
        nis: student.nisn,
        absen: student.absen,
        name: student.nama,
        gender: null,
        groupId,
      },
    });
  }
  console.log(`✅ ${studentsData.siswa.length} students assigned to ${groupsData.kelompok.length} groups`);

  await prisma.$transaction(
    schedules.map((schedule) =>
      prisma.schedule.upsert({
        where: {
          academicYear_term_day_startTime: {
            academicYear: schedule.academicYear,
            term: schedule.term,
            day: schedule.day,
            startTime: schedule.startTime,
          },
        },
        update: schedule,
        create: schedule,
      })
    )
  );
  console.log(`✅ ${schedules.length} schedule entries created for ${scheduleData.tahunAjaran}`);

  const tasks = [
    {
      title: "Website Portfolio Kelas",
      description: "Membuat website portfolio menggunakan Next.js dan Tailwind CSS",
      deadline: new Date("2025-02-15"),
      status: TaskStatus.PROSES,
      groupName: "Tim Frontend",
    },
    {
      title: "Sistem Informasi Perpustakaan",
      description: "Membangun aplikasi CRUD perpustakaan dengan PHP dan MySQL",
      deadline: new Date("2025-02-20"),
      status: TaskStatus.BELUM,
      groupName: "Tim Backend",
    },
    {
      title: "Desain Database E-Commerce",
      description: "Merancang ERD dan skema database untuk toko online",
      deadline: new Date("2025-02-10"),
      status: TaskStatus.SELESAI,
      groupName: "Tim Database",
    },
    {
      title: "Aplikasi Todo List React Native",
      description: "Membuat aplikasi mobile sederhana dengan React Native",
      deadline: new Date("2025-02-25"),
      status: TaskStatus.PROSES,
      groupName: "Tim Mobile",
    },
    {
      title: "Konfigurasi Server Linux",
      description: "Setup web server Nginx, PHP-FPM, dan MySQL di VPS",
      deadline: new Date("2025-03-01"),
      status: TaskStatus.BELUM,
      groupName: "Tim DevOps",
    },
  ];

  for (const task of tasks) {
    const existing = await prisma.groupTask.findFirst({
      where: { title: task.title, groupName: task.groupName },
      select: { id: true },
    });
    if (existing) {
      await prisma.groupTask.update({ where: { id: existing.id }, data: task });
    } else {
      await prisma.groupTask.create({ data: task });
    }
  }
  console.log(`✅ ${tasks.length} group tasks synchronized`);

  const galleryItems = [
    {
      title: "Kegiatan Belajar Mengajar",
      imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=600&fit=crop",
      description: "Dokumentasi kegiatan belajar mengajar di kelas",
    },
    {
      title: "Praktik Laboratorium Komputer",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop",
      description: "Siswa sedang praktik pemrograman di lab komputer",
    },
    {
      title: "Kunjungan Industri",
      imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop",
      description: "Kunjungan ke perusahaan teknologi terkemuka",
    },
    {
      title: "Lomba Pemrograman",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop",
      description: "Tim PPLG X-3 mengikuti lomba coding tingkat provinsi",
    },
    {
      title: "Bakti Sosial Kelas",
      imageUrl: "https://images.unsplash.com/photo-1590480304253-19d7e37f25e0?w=800&h=600&fit=crop",
      description: "Kegiatan bakti sosial membersihkan lingkungan sekolah",
    },
    {
      title: "Wisuda Angkatan 2024",
      imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop",
      description: "Perayaan wisuda dan penyalaran tugas pengurus kelas",
    },
  ];

  for (const item of galleryItems) {
    const existing = await prisma.galleryItem.findFirst({
      where: { title: item.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.galleryItem.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.galleryItem.create({ data: item });
    }
  }
  console.log(`✅ ${galleryItems.length} gallery items synchronized`);

  const karyaItems = [
    {
      title: "E-Learning Platform",
      description: "Platform pembelajaran online dengan fitur video, kuis, dan forum diskusi",
      imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop",
      author: "Ahmad Fauzi",
      link: "https://github.com/ahmadfauzi/elearning",
    },
    {
      title: "Inventory Management System",
      description: "Sistem manajemen inventaris barang sekolah dengan barcode scanner",
      imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=400&fit=crop",
      author: "Siti Nurhaliza",
      link: "https://github.com/sitinurhaliza/inventory",
    },
    {
      title: "Booking Lapangan Futsal",
      description: "Aplikasi booking lapangan futsal real-time dengan payment gateway",
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
      author: "Budi Santoso",
      link: "https://github.com/budisantoso/booking-futsal",
    },
    {
      title: "Sistem Absensi RFID",
      description: "Absensi otomatis menggunakan RFID dan Notifikasi WhatsApp ke orang tua",
      imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop",
      author: "Dewi Sartika",
      link: "https://github.com/dewisartika/absensi-rfid",
    },
    {
      title: "Marketplace UMKM",
      description: "Platform jual beli untuk UMKM desa dengan fitur chat dan kurir",
      imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
      author: "Eko Prasetyo",
      link: "https://github.com/ekoprasetyo/umkm-marketplace",
    },
    {
      title: "Smart Home IoT",
      description: "Sistem otomasi rumah pintar berbasis ESP32 dan MQTT",
      imageUrl: "https://images.unsplash.com/photo-1558002038-1055907df827?w=600&h=400&fit=crop",
      author: "Fitri Handayani",
      link: "https://github.com/fitrihandayani/smart-home",
    },
  ];

  for (const karya of karyaItems) {
    const existing = await prisma.karya.findFirst({
      where: { title: karya.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.karya.update({ where: { id: existing.id }, data: karya });
    } else {
      await prisma.karya.create({ data: karya });
    }
  }
  console.log(`✅ ${karyaItems.length} karya items synchronized`);

  const infaqRecords = [
    { name: "Ahmad Fauzi", amount: 50000, date: new Date("2025-01-15"), note: "Infaq bulanan Januari" },
    { name: "Siti Nurhaliza", amount: 50000, date: new Date("2025-01-15"), note: "Infaq bulanan Januari" },
    { name: "Budi Santoso", amount: 50000, date: new Date("2025-01-15"), note: "Infaq bulanan Januari" },
    { name: "Dewi Sartika", amount: 50000, date: new Date("2025-01-15"), note: "Infaq bulanan Januari" },
    { name: "Eko Prasetyo", amount: 50000, date: new Date("2025-02-15"), note: "Infaq bulanan Februari" },
    { name: "Fitri Handayani", amount: 50000, date: new Date("2025-02-15"), note: "Infaq bulanan Februari" },
    { name: "Gunawan Wibowo", amount: 75000, date: new Date("2025-02-15"), note: "Infaq bulanan Februari + donasi tambahan" },
    { name: "Hana Kirana", amount: 50000, date: new Date("2025-02-15"), note: "Infaq bulanan Februari" },
  ];

  for (const infaq of infaqRecords) {
    const existing = await prisma.infaq.findFirst({
      where: { name: infaq.name, date: infaq.date },
      select: { id: true },
    });
    if (existing) {
      await prisma.infaq.update({ where: { id: existing.id }, data: infaq });
    } else {
      await prisma.infaq.create({ data: infaq });
    }
  }
  console.log(`✅ ${infaqRecords.length} infaq records synchronized`);

  const seededStudentCount = await prisma.student.count({
    where: { nis: { in: studentsData.siswa.map((student) => student.nisn) } },
  });
  if (seededStudentCount !== studentsData.siswa.length) {
    throw new Error(`Student seed verification failed: expected ${studentsData.siswa.length}, found ${seededStudentCount}`);
  }

  console.log("🎉 Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });