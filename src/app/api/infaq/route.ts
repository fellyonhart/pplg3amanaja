import { NextResponse } from "next/server";
import { getInfaqRecords } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const records = await getInfaqRecords();
    return NextResponse.json(records);
  } catch (error) {
    console.error("Error fetching infaq:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
