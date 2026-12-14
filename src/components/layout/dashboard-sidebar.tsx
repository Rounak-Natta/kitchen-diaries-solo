"use client";
import { memo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UtensilsCrossed, X } from "lucide-react";
import { dashboardGroups } from "@/config/dashboard-nav";
import { cn } from "@/lib/utils";

interface Props { collapsed: boolean; mobileOpen: boolean; onNavigate: () => void; allowed: string[]; name: string; role: string }
function DashboardSidebar({collapsed,mobileOpen,onNavigate,allowed,name,role}: Props) {
  const pathname = usePathname();
  const compact = collapsed && !mobileOpen;
  const initials = name.trim().split(/\s+/).slice(0,2).map(word=>word[0]?.toUpperCase()).join("") || "KD";
  return <aside id="workspace-navigation" aria-label="Workspace navigation" className={cn("kd-sidebar h-dvh shrink-0 flex-col border-r border-border bg-card", mobileOpen ? "fixed inset-y-0 left-0 z-50 flex w-[268px] lg:static" : "hidden lg:flex", compact ? "lg:w-[72px]" : "lg:w-[238px]")}>
    <div className={cn("flex h-[68px] shrink-0 items-center border-b border-border",compact ? "justify-center px-2":"gap-2 px-4")}>
      <Link href="/dashboard" prefetch={false} onClick={onNavigate} className={cn("flex min-w-0 flex-1 items-center gap-3",compact && "justify-center")} aria-label="Kitchen Diaries home">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><UtensilsCrossed size={19}/></span>
        {!compact && <span className="min-w-0"><span className="block truncate text-[14px] font-semibold tracking-tight">Kitchen Diaries</span><span className="block text-[11px] text-muted-foreground">Restaurant management</span></span>}
      </Link>
      {mobileOpen && <button type="button" onClick={onNavigate} aria-label="Close navigation" className="kd-icon-button inline-flex lg:hidden"><X size={18}/></button>}
    </div>
    <nav aria-label="Main navigation" className={cn("flex-1 overflow-y-auto overscroll-contain py-4",compact ? "px-2":"px-3")}>
      {dashboardGroups.map(group => {
        const items=group.items.filter(item=>allowed.includes(item.href));
        if(!items.length) return null;
        return <div key={group.label} className="mb-4 last:mb-0">
          {!compact && <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[.10em] text-muted-foreground">{group.label}</p>}
          <div className="space-y-0.5">{items.map(item=>{
            const active=pathname===item.href || pathname.startsWith(item.href+"/");
            const Icon=item.icon;
            return <Link key={item.href} href={item.href} prefetch={false} onClick={onNavigate} aria-current={active?"page":undefined} aria-label={item.title} title={compact?item.title:undefined} className={cn("kd-nav-link flex h-9 items-center rounded-md text-[13px] font-medium transition-colors",compact?"justify-center":"gap-2.5 px-2.5",active?"bg-primary/10 text-primary font-semibold":"text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <Icon size={17} strokeWidth={1.8} className="shrink-0"/>{!compact && <span className="truncate">{item.title}</span>}
            </Link>;
          })}</div>
        </div>;
      })}
    </nav>
    <div className={cn("flex shrink-0 items-center gap-2.5 border-t border-border py-3",compact?"justify-center px-2":"px-4")}>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground" aria-hidden="true">{initials}</span>
      {!compact && <div className="min-w-0"><p className="truncate text-sm font-semibold">{name}</p><p className="truncate text-xs capitalize text-muted-foreground">{role.toLowerCase().replaceAll("_"," ")}</p></div>}
    </div>
  </aside>;
}
export default memo(DashboardSidebar);
