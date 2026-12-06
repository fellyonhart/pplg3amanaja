import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { getAccessibleAdminResources } from "@/lib/admin-access";
import { getCurrentAdminSession } from "@/lib/auth";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getCurrentAdminSession();
  if (!session) redirect("/login?callbackUrl=/admin");

  const accessibleResources = getAccessibleAdminResources(session.user);
  if (accessibleResources.length === 0) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
          <h1 className="text-xl font-bold text-text-primary">Akses belum diberikan</h1>
          <p className="mt-2 text-text-secondary">Admin utama belum memberikan akses kelola bagian untuk akunmu.</p>
        </div>
      </AppLayout>
    );
  }

  const { tab } = await searchParams;

  return (
    <AppLayout>
      <AdminClient
        initialTab={tab}
        allowedResourceSlugs={accessibleResources.map((resource) => resource.slug)}
      />
    </AppLayout>
  );
}
