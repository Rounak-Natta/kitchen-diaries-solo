"use client";
import { memo } from "react";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { dashboardNav } from "@/config/dashboard-nav";
import { NotificationCenter } from "@/features/notifications/components/notification-center";
import { LogoutButton } from "@/features/auth/components/logout-button";
function DashboardNavbar({onToggle}: {onToggle:()=>void}) {
  const pathname=usePathname();
  const title=pathname==="/orders/new"?"New order":dashboardNav.find(item=>pathname===item.href || pathname.startsWith(item.href+"/"))?.title ?? "Workspace";
  return <header className="sticky top-0 z-40 border-b border-border bg-card"><div className="flex h-[68px] items-center justify-between gap-3 px-4 lg:px-6">
    <div className="flex min-w-0 items-center gap-3"><button type="button" aria-label="Toggle navigation" onClick={onToggle} className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card hover:bg-muted"><Menu size={18}/></button><div className="min-w-0"><h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1><p className="hidden sm:block text-xs text-muted-foreground">Restaurant workspace</p></div></div>
    <div className="flex shrink-0 items-center gap-2 sm:gap-4"><span className="hidden lg:inline-flex items-center gap-2 text-xs text-muted-foreground">Cloud edition</span><NotificationCenter/><LogoutButton/></div>
  </div></header>;
}
export default memo(DashboardNavbar);
