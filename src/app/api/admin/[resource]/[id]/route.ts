import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteRecord, errorResponse, updateRecord } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ resource: string; id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { resource, id } = await params;
  const session = await getAdminSession(resource);
  if (!session) {
    return NextResponse.json({ error: "Akses ke bagian ini tidak diizinkan." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json().catch(() => null);
    await updateRecord(resource, id, body, session.user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { resource, id } = await params;
  const session = await getAdminSession(resource);
  if (!session) {
    return NextResponse.json({ error: "Akses ke bagian ini tidak diizinkan." }, { status: 403 });
  }

  try {
    await deleteRecord(resource, id, session.user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
