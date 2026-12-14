import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/api-auth";
import { hasPermission, PERMISSIONS } from "@/lib/rbac";
import { getMenuData } from "@/features/orders/queries/get-menu-data";
import { OrderLayout } from "@/features/orders/components/order-layout";
export default async function NewOrderPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, PERMISSIONS.ORDERS_CREATE)) redirect("/unauthorized");
  const menu = await getMenuData(user.restaurantId);
  return <OrderLayout {...menu}/>;
}
