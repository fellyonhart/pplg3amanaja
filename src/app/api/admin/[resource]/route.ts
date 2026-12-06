import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createRecord, errorResponse, listRecords } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ resource: string }> };

export async function GET(_request: Request, { params }: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Hanya admin yang boleh mengakses ini." }, { status: 403 });
  }

  try {
    const { resource } = await params;
    return NextResponse.json(await listRecords(resource));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Hanya admin yang boleh mengakses ini." }, { status: 403 });
  }

  try {
    const { resource } = await params;
    const body: unknown = await request.json().catch(() => null);
    await createRecord(resource, body);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
