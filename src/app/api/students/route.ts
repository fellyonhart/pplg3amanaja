import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getStudents } from "@/lib/data";

export const dynamic = "force-dynamic";

// Terbuka untuk pengunjung. NIS, telepon, dan email hanya dikirim ke admin.
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const isAdmin = session?.user?.role === "ADMIN";
    const students = await getStudents();

    if (isAdmin) {
      return NextResponse.json(students);
    }

    return NextResponse.json(
      students.map((student) => ({
        id: student.id,
        absen: student.absen,
        name: student.name,
        genderResolved: student.genderResolved,
        genderSource: student.genderSource,
        group: student.group,
      }))
    );
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
