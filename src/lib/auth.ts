import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import {
  canAccessAdminResource,
  hasAdminDashboardAccess,
} from "@/lib/admin-access";

export async function getCurrentAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, name: true, role: true, adminAccess: true, permissions: true },
  });
  if (!user) return null;

  session.user.email = user.email;
  session.user.name = user.name;
  session.user.role = user.role;
  session.user.adminAccess = user.adminAccess;
  session.user.permissions = user.permissions;
  return session;
}

/** Mengembalikan session hanya jika pengguna berhak membuka bagian yang diminta. */
export async function getAdminSession(resource?: string) {
  const session = await getCurrentAdminSession();
  if (!session) return null;

  const allowed = resource
    ? canAccessAdminResource(session.user, resource)
    : hasAdminDashboardAccess(session.user);
  return allowed ? session : null;
}
