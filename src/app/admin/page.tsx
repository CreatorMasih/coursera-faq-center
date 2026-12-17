import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAllHelpCenterData } from "@/lib/sheets/repository";
import type { AdminRole } from "@/lib/types";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  const role = (session?.user as { role?: AdminRole } | undefined)?.role;
  if (!role) {
    redirect("/admin/login");
  }

  const data = await getAllHelpCenterData();

  return (
    <AdminDashboardClient
      initialData={data}
      adminEmail={session?.user?.email ?? "admin"}
      adminRole={role}
    />
  );
}
