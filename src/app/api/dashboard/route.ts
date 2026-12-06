import { NextResponse } from "next/server";
import { getDashboardStats, getRecentTasks, getRecentGallery } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [stats, recentTasks, recentGallery] = await Promise.all([
      getDashboardStats(),
      getRecentTasks(5),
      getRecentGallery(3),
    ]);

    return NextResponse.json({ stats, recentTasks, recentGallery });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
