import { NextResponse } from "next/server";
import { ScheduleTerm } from "@prisma/client";
import { getSchedules } from "@/lib/data";

export const dynamic = "force-dynamic";

function isScheduleTerm(value: string): value is ScheduleTerm {
  return Object.values(ScheduleTerm).some((term) => term === value);
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const term = url.searchParams.get("term") ?? ScheduleTerm.GANJIL;
    const academicYear = url.searchParams.get("academicYear") ?? "2026-2027";

    if (!isScheduleTerm(term)) {
      return NextResponse.json({ error: "Invalid schedule term" }, { status: 400 });
    }

    if (!/^\d{4}-\d{4}$/.test(academicYear)) {
      return NextResponse.json({ error: "Invalid academic year" }, { status: 400 });
    }

    const schedules = await getSchedules(term, academicYear);
    return NextResponse.json(schedules);
  } catch (error) {
    console.error("Error fetching schedules:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
