// Logika status pelajaran berdasarkan jam (menit sejak tengah malam).
// Dipisah dari komponen supaya bisa diuji tanpa render UI.

export type LessonStatus = "selesai" | "berlangsung" | "belum";

const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** "07:30" -> 450 */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * - selesai     : waktu sekarang >= jam selesai
 * - berlangsung : jam mulai <= waktu sekarang < jam selesai
 * - belum       : waktu sekarang < jam mulai
 */
export function getLessonStatus(startTime: string, endTime: string, nowMinutes: number): LessonStatus {
  if (nowMinutes >= toMinutes(endTime)) return "selesai";
  if (nowMinutes >= toMinutes(startTime)) return "berlangsung";
  return "belum";
}

/** Nama hari gaya "Senin".."Minggu" dari Date. */
export function dayNameFromDate(date: Date): string {
  return dayNames[date.getDay()];
}

/** "14:03:25" (dua digit) untuk jam real-time. */
export function formatClock(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Nomor minggu ISO (minggu berisi hari Kamis pertama tahun itu).
 * Dipakai untuk menentukan minggu ganjil/genap: paritas nomor minggu
 * cocok dengan hitungan minggu sekolah (Senin-Minggu, flip tiap 7 hari).
 */
export function isoWeekNumber(date: Date): number {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7; // Senin=1 .. Minggu=7
  utc.setUTCDate(utc.getUTCDate() + 4 - day); // pindah ke Kamis minggu ini
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/** Term jadwal aktif: minggu ganjil -> GANJIL, minggu genap -> GENAP. */
export function termFromDate(date: Date): "GANJIL" | "GENAP" {
  return isoWeekNumber(date) % 2 === 0 ? "GENAP" : "GANJIL";
}

const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

export interface NotifSchedule {
  day: string;
  subject: string;
  startTime: string;
  endTime: string;
}

export interface NotifTask {
  title: string;
  deadline: string;
  status: string;
}

export type NotifState =
  | { kind: "berlangsung"; subject: string; startTime: string; endTime: string }
  | { kind: "akan"; subject: string; startTime: string }
  | { kind: "selesai" }
  | { kind: "libur" }
  | { kind: "kosong" };

export interface JadwalNotif {
  state: NotifState;
  /** Tugas berstatus belum selesai (untuk ditampilkan saat tidak ada agenda). */
  pendingTasks: { title: string; deadline: string; status: string }[];
}

/**
 * Status notifikasi global di navbar:
 * - hari kerja: pelajaran sedang berlangsung / akan dimulai / sudah selesai / kosong
 * - hari libur (Sabtu-Minggu): "tidak ada agenda"
 * - saat tidak ada agenda (libur/kosong), tugas berstatus belum SELESAI ikut ditampilkan
 */
export function computeJadwalNotif(
  now: Date,
  schedules: NotifSchedule[],
  tasks: NotifTask[]
): JadwalNotif {
  const pendingTasks = tasks
    .filter((task) => task.status !== "SELESAI")
    .map((task) => ({ title: task.title, deadline: task.deadline, status: task.status }));

  const day = dayNameFromDate(now);
  if (!weekdays.includes(day)) {
    return { state: { kind: "libur" }, pendingTasks };
  }

  const todaySchedules = schedules.filter((schedule) => schedule.day === day);
  if (todaySchedules.length === 0) {
    return { state: { kind: "kosong" }, pendingTasks };
  }

  const nowMinutes = minutesOfDay(now);

  const ongoing = todaySchedules.find(
    (schedule) => getLessonStatus(schedule.startTime, schedule.endTime, nowMinutes) === "berlangsung"
  );
  if (ongoing) {
    return {
      state: {
        kind: "berlangsung",
        subject: ongoing.subject,
        startTime: ongoing.startTime,
        endTime: ongoing.endTime,
      },
      pendingTasks,
    };
  }

  // API mengembalikan urut startTime, jadi find = pelajaran berikutnya.
  const upcoming = todaySchedules.find(
    (schedule) => toMinutes(schedule.startTime) > nowMinutes
  );
  if (upcoming) {
    return {
      state: { kind: "akan", subject: upcoming.subject, startTime: upcoming.startTime },
      pendingTasks,
    };
  }

  return { state: { kind: "selesai" }, pendingTasks };
}
