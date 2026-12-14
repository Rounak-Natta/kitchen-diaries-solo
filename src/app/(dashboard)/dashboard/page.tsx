import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, Boxes, CheckCircle2, Clock3, CreditCard, Package2, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { getAuthUser } from "@/lib/api-auth";
import { hasPermission, PERMISSIONS } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { getBusinessDate } from "@/lib/business-date";
import { formatMoney, formatWorkspaceDate, formatStatus } from "@/components/shared/workspace-format";
import { WorkspaceStatus } from "@/components/shared/workspace-status";
import type { AuthUser } from "@/lib/auth";
import PageHeader from "@/components/shared/page-header";

const shortDay = new Intl.DateTimeFormat("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC" });
const shortcuts = [
  { href:"/orders/new", title:"Create order", description:"Start a dine-in, takeaway or delivery order.", icon:Plus, permission:PERMISSIONS.ORDERS_CREATE },
  { href:"/orders", title:"Manage orders", description:"Review and progress existing orders.", icon:ShoppingBag, permission:PERMISSIONS.ORDERS_READ },
  { href:"/billing", title:"Billing register", description:"Review bills and payment status.", icon:CreditCard, permission:PERMISSIONS.ORDERS_READ },
  { href:"/menu", title:"Menu catalog", description:"Browse food and beverage items.", icon:Package2, permission:PERMISSIONS.MENU_VIEW },
  { href:"/inventory", title:"Inventory", description:"Review stock and ingredient levels.", icon:Boxes, permission:PERMISSIONS.INVENTORY_VIEW },
  { href:"/analytics", title:"Analytics", description:"Review restaurant performance.", icon:BarChart3, permission:PERMISSIONS.ANALYTICS_READ },
];

function Metric({label,value,detail,icon:Icon}: {label:string;value:string|number;detail:string;icon:typeof ShoppingBag}) {
  return <div className="kd-panel flex flex-col justify-between p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-muted-foreground">{label}</p><Icon size={18} strokeWidth={1.75} className="shrink-0 text-primary"/></div><div><p className="mt-4 break-words text-[27px] font-semibold leading-none tracking-tight tabular-nums sm:text-[30px]">{value}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p></div></div>;
}

async function OperationalOverview({user}: {user:AuthUser}) {
  const canOrders = hasPermission(user.role,PERMISSIONS.ORDERS_READ);
  const canBilling = hasPermission(user.role,PERMISSIONS.BILLING_READ);
  const businessDate = getBusinessDate();
  const restaurantId = user.restaurantId;
  try {
    // Tenant-scoped, permission-checked, read-only queries. No client polling.
    const [restaurant, counts, recent, billing] = await Promise.all([
      prisma.restaurant.findUnique({where:{id:restaurantId},select:{name:true}}),
      canOrders ? prisma.order.groupBy({by:["status"],where:{restaurantId,businessDate},_count:{_all:true}}) : Promise.resolve([]),
      canOrders ? prisma.order.findMany({where:{restaurantId},orderBy:{createdAt:"desc"},take:6,select:{id:true,orderNumber:true,customerName:true,orderType:true,status:true,total:true,createdAt:true}}) : Promise.resolve([]),
      canBilling ? prisma.bill.aggregate({where:{restaurantId,businessDate,status:"ACTIVE"},_sum:{grandTotal:true,dueAmount:true}}) : Promise.resolve(null),
    ]);
    const orderCount = counts.reduce((sum,row)=>sum+row._count._all,0);
    const active = counts.filter(row=>row.status!=="COMPLETED"&&row.status!=="CANCELLED").reduce((sum,row)=>sum+row._count._all,0);
    const completed = counts.find(row=>row.status==="COMPLETED")?._count._all ?? 0;
    return <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2 text-sm"><UtensilsCrossed size={16} className="shrink-0 text-primary"/><span className="font-medium">{restaurant?.name ?? "Restaurant workspace"}</span></div><span className="text-xs text-muted-foreground">Business date · {businessDate.toISOString().slice(0,10)}</span></div>
      {(canOrders||canBilling) && <section aria-label="Today's operating metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {canOrders && <><Metric label="Orders today" value={orderCount} detail="All orders this business day" icon={ShoppingBag}/><Metric label="In progress today" value={active} detail="Not completed or cancelled" icon={Clock3}/><Metric label="Completed today" value={completed} detail="Orders marked completed" icon={CheckCircle2}/></>}
        {billing && <Metric label="Billed today" value={formatMoney(Number(billing._sum.grandTotal ?? 0))} detail={`${formatMoney(Number(billing._sum.dueAmount ?? 0))} due · active bills`} icon={CreditCard}/>}
      </section>}
      {canOrders && <section className="kd-panel overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5"><div><h2 className="text-base font-semibold tracking-tight">Recent orders</h2><p className="mt-0.5 text-xs text-muted-foreground">Latest activity across all business dates</p></div><Link prefetch={false} href="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">View orders <ArrowRight size={15}/></Link></div>
        {recent.length ? <div className="overflow-x-auto"><table className="kd-table min-w-[650px]"><thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col" className="text-right">Total</th><th scope="col"><span className="sr-only">Details</span></th></tr></thead><tbody>{recent.map(order=><tr key={order.id}><td><Link prefetch={false} href={`/orders/${order.id}/lifecycle`} className="font-semibold text-primary hover:underline">{order.orderNumber}</Link><p className="mt-1 text-xs text-muted-foreground">{formatWorkspaceDate(order.createdAt)}</p></td><td>{order.customerName || "Walk-in"}</td><td className="whitespace-nowrap text-muted-foreground">{formatStatus(order.orderType)}</td><td><WorkspaceStatus value={order.status}/></td><td className="kd-amount text-right font-semibold">{formatMoney(Number(order.total))}</td><td className="text-right"><Link prefetch={false} href={`/orders/${order.id}/lifecycle`} aria-label={`Open ${order.orderNumber}`} className="inline-flex items-center justify-center rounded-md p-2 text-primary hover:bg-muted"><ArrowRight size={16}/></Link></td></tr>)}</tbody></table></div> : <div className="px-5 py-10 text-center"><ShoppingBag size={24} className="mx-auto mb-3 text-muted-foreground"/><p className="text-sm font-medium">No orders yet</p><p className="mt-1 text-xs text-muted-foreground">Your recent orders will appear here as you create them.</p>{hasPermission(user.role,PERMISSIONS.ORDERS_CREATE) && <Link prefetch={false} href="/orders/new" className="kd-secondary-button mt-4"><Plus size={16}/> Create first order</Link>}</div>}
      </section>}
    </div>;
  } catch(error) {
    console.error("Dashboard overview query failed",error);
    return <section role="alert" className="kd-panel p-5"><p className="font-semibold">Overview is temporarily unavailable</p><p className="mt-1 text-sm text-muted-foreground">The workspace actions below are still available. Reopen Overview to try again.</p></section>;
  }
}

function OverviewLoading(){return <div role="status" aria-label="Loading restaurant overview" className="space-y-4 animate-pulse"><div className="h-4 w-56 rounded bg-muted"/><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="kd-panel h-28 p-5"><div className="h-3 w-24 rounded bg-muted"/><div className="mt-5 h-7 w-20 rounded bg-muted"/></div>)}</div><div className="kd-panel h-40"/></div>}

export default async function DashboardPage() {
  const user=await getAuthUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role,PERMISSIONS.DASHBOARD_ACCESS)) redirect("/unauthorized");
  const firstName=user.name.trim().split(/\s+/)[0] || user.name;
  const actions=shortcuts.filter(action=>hasPermission(user.role,action.permission));
  return <section className="space-y-6"><PageHeader title={`Welcome back, ${firstName}`} description="Here is what is happening in your restaurant." action={<span className="text-sm text-muted-foreground">{shortDay.format(getBusinessDate())}</span>}/>
    <Suspense fallback={<OverviewLoading/>}><OperationalOverview user={user}/></Suspense>
    {!!actions.length && <section><div className="mb-3"><h2 className="text-base font-semibold tracking-tight">Quick actions</h2><p className="mt-0.5 text-xs text-muted-foreground">Go directly to your daily tasks.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{actions.map(action=><Link key={action.href} prefetch={false} href={action.href} className="kd-panel group flex min-w-0 items-center gap-3 p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-primary"><action.icon size={18}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{action.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{action.description}</span></span><ArrowRight size={16} className="shrink-0 text-muted-foreground group-hover:text-primary"/></Link>)}</div></section>}
  </section>;
}
