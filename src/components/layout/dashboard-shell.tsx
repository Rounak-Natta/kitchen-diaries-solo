"use client";
import { memo, useState } from "react";
import DashboardNavbar from "./dashboard-navbar";
import DashboardSidebar from "./dashboard-sidebar";
function DashboardShell({children}:{children:React.ReactNode}) {
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  function toggle(){if(window.matchMedia("(min-width: 1024px)").matches) setCollapsed(v=>!v); else setMobileOpen(v=>!v);}
  return <div className="flex h-dvh overflow-hidden bg-background">
    {mobileOpen && <button aria-label="Close navigation" onClick={()=>setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/35 lg:hidden"/>}
    <DashboardSidebar collapsed={collapsed} mobileOpen={mobileOpen} onNavigate={()=>setMobileOpen(false)}/>
    <div className="flex min-w-0 flex-1 flex-col"><DashboardNavbar onToggle={toggle}/><main className="flex-1 overflow-y-auto"><div className="page-container py-5 lg:py-6"><div className="section-gap">{children}</div></div></main></div>
  </div>;
}
export default memo(DashboardShell);
