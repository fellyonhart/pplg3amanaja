"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { AdminLink } from "@/components/ui/AdminLink";
import { Calendar, Clock, User, BookOpen, Loader2, MapPin, CalendarDays } from "lucide-react";
import {
  dayNameFromDate,
  formatClock,
  getLessonStatus,
  minutesOfDay,
  termFromDate,
} from "@/lib/jadwal-status";

interface Schedule {
  id: string;
  academicYear: string;
  term: "GANJIL" | "GENAP";
  day: string;
  subject: string;
  room: string | null;
  teacher: string | null;
  startTime: string;
  endTime: string;
}

const academicYear = "2026-2027";
const dayOrder = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const weekdays = dayOrder.slice(0, 5);

function mergeConsecutiveSchedules(schedules: Schedule[]) {
  return schedules.reduce<Schedule[]>((merged, schedule) => {
    const previous = merged[merged.length - 1];
    const canMerge =
      previous &&
      previous.day === schedule.day &&
      previous.subject === schedule.subject &&
      previous.teacher === schedule.teacher &&
      previous.room === schedule.room &&
      previous.endTime === schedule.startTime;

    if (canMerge) {
      merged[merged.length - 1] = { ...previous, endTime: schedule.endTime };
    } else {
      merged.push(schedule);
    }

    return merged;
  }, []);
}

export function JadwalClient() {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // null sampai mount pertama supaya cocok dengan render server (anti hydration).
  const [now, setNow] = useState<Date | null>(null);

  // Term diturunkan dari tanggal sekarang: minggu genap -> GENAP, ganjil -> GANJIL.
  // Minggu lain nonaktif (tab dimatikan), sesuai permintaan user.
  const term = now ? termFromDate(now) : null;

  // Jam real-time: update tiap detik.
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!term) return; // tunggu `now` terisi supaya term benar sejak awal
    const controller = new AbortController();

    async function loadSchedules() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/schedules?term=${term}&academicYear=${academicYear}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error("Gagal memuat jadwal.");
        }
        const data: Schedule[] = await response.json();
        setSchedules(data);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : "Gagal memuat jadwal.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadSchedules();
    return () => controller.abort();
  }, [term]);

  const sortedSchedules = [...schedules].sort((a, b) => {
    const dayA = dayOrder.indexOf(a.day);
    const dayB = dayOrder.indexOf(b.day);
    if (dayA !== dayB) return dayA - dayB;
    return a.startTime.localeCompare(b.startTime);
  });

  const groupedSchedules = mergeConsecutiveSchedules(sortedSchedules);

  // Tab hari: null = otomatis ikut hari ini (Sen-Jum); setelah mount, `now` terisi.
  const todayName = now ? dayNameFromDate(now) : "Senin";
  const activeDay = selectedDay ?? (weekdays.includes(todayName) ? todayName : "Senin");
  const selectedSchedules = groupedSchedules.filter((schedule) => schedule.day === activeDay);

  // Status real-time hanya relevan kalau tab hari = hari ini.
  const isToday = now !== null && activeDay === todayName;
  const nowMinutes = now ? minutesOfDay(now) : 0;
  const ongoing =
    isToday && now
      ? selectedSchedules.find(
          (schedule) => getLessonStatus(schedule.startTime, schedule.endTime, nowMinutes) === "berlangsung"
        )
      : undefined;

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-7">
        <div className="flex justify-end">
          <AdminLink tab="jadwal" label="Kelola jadwal" />
        </div>

        <header className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <BookOpen className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary">Jadwal Pelajaran</h1>
            <p className="mt-2 text-text-secondary">Jadwal belajar PPLG X-3</p>
          </div>
        </header>

        <section className="space-y-3 text-center" aria-label="Pilih periode dan hari">
          <div className="inline-flex rounded-2xl border border-border bg-surface p-1.5" role="group" aria-label="Pilih minggu">
            {(["GANJIL", "GENAP"] as const).map((value) => {
              const isActive = term === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  disabled={!isActive}
                  title={
                    isActive
                      ? "Minggu aktif"
                      : `Tidak aktif — minggu ${value === "GANJIL" ? "ganjil" : "genap"} baru jalan saat minggunya tiba`
                  }
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "cursor-not-allowed text-text-muted opacity-50"
                  }`}
                >
                  Minggu {value === "GANJIL" ? "Ganjil" : "Genap"}
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Pilih hari">
          {weekdays.map((day) => {
            const isSelected = activeDay === day;
            return (
              <button
                key={day}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedDay(day)}
                className={`min-w-24 rounded-xl border px-5 py-3 text-sm font-medium transition-colors ${
                  isSelected
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-border bg-surface text-text-secondary hover:border-primary/50 hover:text-text-primary"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <Card variant="default" padding="none" className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border bg-primary-light/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                <Calendar size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">{activeDay}</h2>
                <p className="text-sm text-text-secondary">{term ? `Minggu ${term === "GANJIL" ? "Ganjil" : "Genap"}` : "Memuat…"}</p>
              </div>
            </div>
          </div>

          <CardContent className="space-y-3 p-4 sm:p-6">
            {isToday && ongoing && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-green-300 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950/40"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0 mt-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-600" />
                </span>
                <div className="text-sm">
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    Sedang berlangsung: {ongoing.subject}
                  </p>
                  <p className="text-green-700 dark:text-green-400">
                    {ongoing.startTime} - {ongoing.endTime}
                    {ongoing.teacher ? ` · ${ongoing.teacher}` : ""}
                    {ongoing.room ? ` · Ruang ${ongoing.room}` : ""}
                  </p>
                </div>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-text-secondary" role="status">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Memuat jadwal...
              </div>
            ) : selectedSchedules.length === 0 ? (
              <p className="py-12 text-center text-sm text-text-muted">Belum ada jadwal untuk hari ini.</p>
            ) : (
              selectedSchedules.map((schedule, index) => {
                const status = isToday
                  ? getLessonStatus(schedule.startTime, schedule.endTime, nowMinutes)
                  : "belum";
                const isFinished = status === "selesai";
                const isOngoing = status === "berlangsung";

                return (
                  <article
                    key={schedule.id}
                    className={`flex gap-4 rounded-2xl border p-4 shadow-sm transition-colors sm:p-5 ${
                      isFinished
                        ? "border-border bg-surface opacity-60"
                        : isOngoing
                          ? "border-green-400 bg-green-50/60 dark:border-green-700 dark:bg-green-950/30"
                          : "border-border bg-surface hover:border-primary/40"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white ${
                        isFinished ? "bg-text-muted" : "bg-primary"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-2">
                          <BookOpen
                            size={17}
                            className={`mt-0.5 shrink-0 ${isFinished ? "text-text-muted" : "text-primary"}`}
                            aria-hidden="true"
                          />
                          <h3
                            className={`font-semibold ${
                              isFinished ? "text-text-muted line-through" : "text-text-primary"
                            }`}
                          >
                            {schedule.subject}
                          </h3>
                          {isOngoing && (
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                              Sedang berlangsung
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex w-fit items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-medium ${
                            isFinished ? "bg-background text-text-muted line-through" : "bg-background text-text-secondary"
                          }`}
                        >
                          <Clock size={14} aria-hidden="true" />
                          {schedule.startTime} - {schedule.endTime}
                        </span>
                      </div>
                      {isFinished && (
                        <p className="mt-1.5 text-xs font-medium text-text-muted italic">
                          Jam pelajaran telah selesai
                        </p>
                      )}
                      {(schedule.teacher || schedule.room) && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary">
                          {schedule.teacher && (
                            <span className="inline-flex items-center gap-1.5">
                              <User size={14} aria-hidden="true" />
                              {schedule.teacher}
                            </span>
                          )}
                          {schedule.room && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={14} aria-hidden="true" />
                              Ruang {schedule.room}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
