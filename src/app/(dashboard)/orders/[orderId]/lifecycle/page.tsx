import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { redirect, notFound } from "next/navigation";
import { getAuthUser } from "@/lib/api-auth";
import { hasPermission, PERMISSIONS } from "@/lib/rbac";
import { getOrderLifecycle } from "@/features/order-lifecycle/queries/order-lifecycle-queries";
import { OrderLifecyclePanel } from "@/features/order-lifecycle/components/order-lifecycle-panel";
import { OrderLifecycleTimeline } from "@/features/order-lifecycle/components/order-lifecycle-timeline";
import { formatOrderStatus } from "@/features/order-lifecycle/lib/order-state-machine";
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(value);
}

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function OrderLifecyclePage({params}: {params: Promise<{orderId:string}>}) {
  const [user, {orderId}] = await Promise.all([getAuthUser(), params]);
  if (!user) redirect("/login");
  if (!hasPermission(user.role, PERMISSIONS.ORDERS_READ)) redirect("/unauthorized");
  const order = await getOrderLifecycle(user.restaurantId, orderId);
  if (!order) notFound();
  const canUpdateStatus = hasPermission(user.role, PERMISSIONS.ORDERS_STATUS_UPDATE);
  const canCancel = hasPermission(user.role, PERMISSIONS.ORDERS_CANCEL);
  return (
    <main className="min-h-screen bg-muted/20 p-4 md:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <header>
          <div className="flex flex-wrap justify-between gap-3">
            <Link prefetch={false} href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground">
              <ArrowLeft className="h-4 w-4" /> Back to Orders
            </Link>
            <Link prefetch={false} href="/orders/reconciliation" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              <ShieldCheck className="h-4 w-4" /> Reconciliation
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{order.orderNumber}</h1>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {formatOrderStatus(order.status)}
            </span>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Live order · {formatOrderStatus(order.orderType)}
          </p>
        </header>

        <OrderLifecycleTimeline order={order} />

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div><p className="text-xs text-muted-foreground">Total</p><p className="mt-1 text-lg font-semibold">{formatCurrency(order.total)}</p></div>
            <div><p className="text-xs text-muted-foreground">Items</p><p className="mt-1 text-lg font-semibold">{order.itemCount}</p></div>
            <div><p className="text-xs text-muted-foreground">Table</p><p className="mt-1 font-semibold">{order.tableNumber ?? "—"}</p></div>
            <div><p className="text-xs text-muted-foreground">Inventory</p><p className="mt-1 font-semibold">{formatOrderStatus(order.inventoryStatus)}</p></div>
            <div><p className="text-xs text-muted-foreground">Customer</p><p className="mt-1 font-semibold">{order.customerName ?? "Walk-in"}</p></div>
            <div><p className="text-xs text-muted-foreground">Created By</p><p className="mt-1 font-semibold">{order.createdByName}</p></div>
            <div><p className="text-xs text-muted-foreground">Created</p><p className="mt-1 font-semibold">{formatDateTime(order.createdAt)}</p></div>
            <div><p className="text-xs text-muted-foreground">Updated</p><p className="mt-1 font-semibold">{formatDateTime(order.updatedAt)}</p></div>
          </div>
        </section>

        <OrderLifecyclePanel
          order={order}
          canUpdateStatus={canUpdateStatus}
          canCancel={canCancel}
        />
      </div>
    </main>
  );
}
