"use client";
import { memo } from "react";
import Link from "next/link";
import { Menu, Plus, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { dashboardNav } from "@/config/dashboard-nav";
import { NotificationCenter } from "@/features/notifications/components/notification-center";
import { LogoutButton } from "@/features/auth/components/logout-button";
function DashboardNavbar({onToggle,expanded,mobileOpen,canCreate}: {onToggle:()=>void;expanded:boolean;mobileOpen:boolean;canCreate:boolean}) {
  const pathname=usePathname();
  const title=pathname==="/orders/new"?"New order":dashboardNav.find(item=>pathname===item.href || pathname.startsWith(item.href+"/"))?.title ?? "Workspace";
  return <header className="kd-topbar relative z-30 shrink-0 border-b border-border bg-card"><div className="flex h-[68px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-7">
    <div className="flex min-w-0 items-center gap-2 sm:gap-3"><button type="button" aria-label="Toggle navigation" aria-controls="workspace-navigation" aria-expanded={expanded} onClick={onToggle} className="kd-icon-button hidden lg:inline-flex"><Menu size={18}/></button><button type="button" aria-label="Open navigation" aria-controls="workspace-navigation" aria-expanded={mobileOpen} onClick={onToggle} className="kd-icon-button inline-flex lg:hidden"><Menu size={18}/></button><div className="flex min-w-0 items-center gap-2 text-sm"><span className="hidden text-muted-foreground sm:inline">Workspace</span><ChevronRight size={13} className="hidden shrink-0 text-muted-foreground sm:inline"/><span className="truncate font-semibold">{title}</span></div></div>
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">{canCreate && pathname!=="/orders/new" && <Link href="/orders/new" prefetch={false} aria-label="New order" className="kd-primary-button hidden sm:inline-flex"><Plus size={16}/> New order</Link>}<NotificationCenter/><span className="hidden h-6 w-px bg-border sm:block"/><LogoutButton className="inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"/></div>
  </div></header>;
}
export default memo(DashboardNavbar);
