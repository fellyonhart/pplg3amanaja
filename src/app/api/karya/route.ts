import { NextResponse } from "next/server";
import { getKaryaItems } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getKaryaItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching karya:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
