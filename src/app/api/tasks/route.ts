import { NextResponse } from "next/server";
import { getGroupTasks } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tasks = await getGroupTasks();
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
