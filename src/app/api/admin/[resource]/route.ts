import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createRecord, errorResponse, listRecords } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ resource: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { resource } = await params;
  const session = await getAdminSession(resource);
  if (!session) {
    return NextResponse.json({ error: "Akses ke bagian ini tidak diizinkan." }, { status: 403 });
  }

  try {
    return NextResponse.json(await listRecords(resource));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  const { resource } = await params;
  const session = await getAdminSession(resource);
  if (!session) {
    return NextResponse.json({ error: "Akses ke bagian ini tidak diizinkan." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json().catch(() => null);
    await createRecord(resource, body);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
