import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { AppLayout } from "@/components/layout/AppLayout";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/admin");

  if (session.user.role !== "ADMIN") {
    return (
      <AppLayout>
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
          <h1 className="text-xl font-bold text-text-primary">Khusus admin</h1>
          <p className="mt-2 text-text-secondary">Akunmu tidak punya akses ke Dashboard Admin.</p>
        </div>
      </AppLayout>
    );
  }

  const { tab } = await searchParams;

  return (
    <AppLayout>
      <AdminClient initialTab={tab} />
    </AppLayout>
  );
}
