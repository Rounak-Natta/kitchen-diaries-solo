import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/api-auth";
import DashboardShell from "@/components/layout/dashboard-shell";
export default async function DashboardLayout({children}: {children: React.ReactNode}) {
  await connection();
  const user = await getAuthUser();
  if (!user) redirect("/login");
  return <main className="min-h-screen bg-background"><DashboardShell>{children}</DashboardShell></main>;
}
