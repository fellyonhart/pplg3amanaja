"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { AdminLink } from "@/components/ui/AdminLink";
import { Calendar, Clock, User, BookOpen, Loader2, MapPin, CalendarDays } from "lucide-react";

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
  const [term, setTerm] = useState<"GANJIL" | "GENAP">("GANJIL");
  const [selectedDay, setSelectedDay] = useState("Senin");
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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
  const selectedSchedules = groupedSchedules.filter((schedule) => schedule.day === selectedDay);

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
            <p className="mt-2 text-text-secondary">Jadwal belajar PPLG X-3 untuk tahun ajaran {academicYear}.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-text-secondary">
              <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
              Tahun ajaran {academicYear}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-text-secondary">
              Minggu {term === "GANJIL" ? "Ganjil" : "Genap"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-text-secondary">
              Hari: {selectedDay}
            </span>
          </div>
        </header>

        <section className="space-y-3 text-center" aria-label="Pilih periode dan hari">
          <p className="text-sm font-semibold text-text-secondary">Pilih minggu</p>
          <div className="inline-flex rounded-2xl border border-border bg-surface p-1.5" role="group" aria-label="Pilih minggu">
            {(["GANJIL", "GENAP"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={term === value}
                onClick={() => setTerm(value)}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                  term === value
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-secondary hover:bg-background hover:text-text-primary"
                }`}
              >
                Minggu {value === "GANJIL" ? "Ganjil" : "Genap"}
              </button>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Pilih hari">
          {weekdays.map((day) => {
            const isSelected = selectedDay === day;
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
                <h2 className="font-semibold text-text-primary">{selectedDay}</h2>
                <p className="text-sm text-text-secondary">Minggu {term === "GANJIL" ? "Ganjil" : "Genap"}</p>
              </div>
            </div>
          </div>

          <CardContent className="space-y-3 p-4 sm:p-6">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-text-secondary" role="status">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Memuat jadwal...
              </div>
            ) : selectedSchedules.length === 0 ? (
              <p className="py-12 text-center text-sm text-text-muted">Belum ada jadwal untuk hari ini.</p>
            ) : (
              selectedSchedules.map((schedule, index) => (
                <article
                  key={schedule.id}
                  className="flex gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary/40 sm:p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2">
                        <BookOpen size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                        <h3 className="font-semibold text-text-primary">{schedule.subject}</h3>
                      </div>
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-background px-2.5 py-1 text-sm font-medium text-text-secondary">
                        <Clock size={14} aria-hidden="true" />
                        {schedule.startTime} - {schedule.endTime}
                      </span>
                    </div>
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
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
