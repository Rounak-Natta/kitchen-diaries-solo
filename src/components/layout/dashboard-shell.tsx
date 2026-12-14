"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import DashboardNavbar from "./dashboard-navbar";
import DashboardSidebar from "./dashboard-sidebar";

type Props = { children: React.ReactNode; name: string; role: string; allowed: string[]; canCreate: boolean };
export default function DashboardShell({children, name, role, allowed, canCreate}: Props) {
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const scroller=useRef<HTMLDivElement>(null);
  const pathname=usePathname();
  useEffect(() => { scroller.current?.scrollTo({top:0}); }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    document.querySelector<HTMLButtonElement>('#workspace-navigation button[aria-label="Close navigation"]')?.focus();
    const onKey=(event: KeyboardEvent) => {if(event.key === "Escape") setMobileOpen(false);};
    const media = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (media.matches) setMobileOpen(false); };
    window.addEventListener("keydown",onKey); media.addEventListener("change",onResize);
    return () => { window.removeEventListener("keydown",onKey); media.removeEventListener("change",onResize); };
  }, [mobileOpen]);
  function toggle(){if(window.matchMedia("(min-width: 1024px)").matches) setCollapsed(v=>!v); else setMobileOpen(v=>!v);}
  return <div className="kd-shell flex h-dvh overflow-hidden bg-background">
    <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[80] focus:left-4 focus:top-4 focus:bg-card focus:p-3">Skip to content</a>
    {mobileOpen && <button aria-label="Close navigation" onClick={()=>setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden"/>}
    <DashboardSidebar collapsed={collapsed} mobileOpen={mobileOpen} onNavigate={()=>setMobileOpen(false)} allowed={allowed} name={name} role={role}/>
    <div className="flex min-w-0 flex-1 flex-col" inert={mobileOpen ? true : undefined}>
      <DashboardNavbar onToggle={toggle} expanded={!collapsed} mobileOpen={mobileOpen} canCreate={canCreate}/>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" id="workspace-content" tabIndex={-1}>
        <div className="kd-workspace page-container py-5 lg:py-7"><div className="section-gap">{children}</div></div>
      </div>
    </div>
  </div>;
}
