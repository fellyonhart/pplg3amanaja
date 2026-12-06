import { NextResponse } from "next/server";
import { getGalleryItems } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getGalleryItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching gallery:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
