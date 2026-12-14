import { redirect } from "next/navigation";
import { getBillingHistory } from "@/features/billing/queries/billing-queries";
import { getAuthUser } from "@/lib/api-auth";
import { hasPermission, PERMISSIONS } from "@/lib/rbac";
import { BillingRegister } from "@/features/billing/components/billing-register";

export default async function BillingHistoryPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, PERMISSIONS.ORDERS_READ) || !user.restaurantId) redirect("/unauthorized");
  const bills = await getBillingHistory(user.restaurantId);
  return <BillingRegister bills={bills} canReadBill={hasPermission(user.role,PERMISSIONS.BILLING_READ)} canCreateOrder={hasPermission(user.role,PERMISSIONS.ORDERS_CREATE)}/>;
}
