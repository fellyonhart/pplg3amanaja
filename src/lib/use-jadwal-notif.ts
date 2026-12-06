"use client";

import { useEffect, useState } from "react";
import {
  computeJadwalNotif,
  termFromDate,
  type JadwalNotif,
  type NotifSchedule,
  type NotifTask,
} from "@/lib/jadwal-status";

const academicYear = "2026-2027";

// Cache tingkat module: data jadwal/tugas jarang berubah, jadi cukup sekali
// per sesi browser — tidak fetch ulang tiap pindah halaman.
let cache: { schedules: NotifSchedule[]; tasks: NotifTask[] } | null = null;
let inflight: Promise<{ schedules: NotifSchedule[]; tasks: NotifTask[] }> | null = null;

function loadNotifData(): Promise<{ schedules: NotifSchedule[]; tasks: NotifTask[] }> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    const term = termFromDate(new Date());
    inflight = Promise.all([
      fetch(`/api/schedules?term=${term}&academicYear=${academicYear}`).then((r) =>
        r.ok ? (r.json() as Promise<NotifSchedule[]>) : []
      ),
      fetch(`/api/tasks`).then((r) => (r.ok ? (r.json() as Promise<NotifTask[]>) : [])),
    ])
      .then(([schedules, tasks]) => {
        cache = { schedules, tasks };
        return cache;
      })
      .catch(() => {
        // Gagal memuat: biarkan null, notif tampil sebagai "memuat" tanpa data.
        inflight = null;
        throw new Error("Gagal memuat notifikasi jadwal.");
      });
  }
  return inflight;
}

/**
 * Notifikasi jadwal global untuk navbar: status pelajaran hari ini
 * (berlangsung/akan dimulai/selesai) atau hari libur + tugas belum selesai.
 * Update tiap detik; data jadwal/tugas diambil sekali per sesi.
 */
export function useJadwalNotif(): { notif: JadwalNotif | null; error: string } {
  const [data, setData] = useState<{ schedules: NotifSchedule[]; tasks: NotifTask[] } | null>(cache);
  const [now, setNow] = useState<Date | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    loadNotifData()
      .then((value) => {
        if (alive) setData(value);
      })
      .catch((loadError) => {
        if (alive) setError(loadError instanceof Error ? loadError.message : "Gagal memuat notifikasi.");
      });
    return () => {
      alive = false;
    };
  }, []);

  // Jam berjalan; null sampai mount supaya cocok dengan render server.
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const notif =
    now && data ? computeJadwalNotif(now, data.schedules, data.tasks) : null;

  return { notif, error };
}
