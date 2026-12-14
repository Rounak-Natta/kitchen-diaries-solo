import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/api-auth";
import { hasPermission, PERMISSIONS } from "@/lib/rbac";
import { dashboardNav } from "@/config/dashboard-nav";
import DashboardShell from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({children}: {children: React.ReactNode}) {
  await connection();
  const user = await getAuthUser();
  if (!user) redirect("/login");
  // Existing page and API permission checks remain authoritative.
  const allowed = dashboardNav.filter(item => hasPermission(user.role, item.permission)).map(item => item.href);
  return <DashboardShell name={user.name} role={user.role} allowed={allowed} canCreate={hasPermission(user.role, PERMISSIONS.ORDERS_CREATE)}>{children}</DashboardShell>;
}
