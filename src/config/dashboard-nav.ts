import { BarChart3, BookOpenText, Boxes, CreditCard, LayoutDashboard, Package2, PlusCircle, Shapes, ShoppingBag, SlidersHorizontal, Trash2, ScrollText, Settings, Download, Users, FileSpreadsheet } from "lucide-react";

// Permission strings are mapped to the existing server-side RBAC policy in the layout.
type NavItem = { title: string; href: string; icon: typeof LayoutDashboard; permission: import("@/lib/rbac/permissions").Permission };
export const dashboardGroups: readonly { label: string; items: readonly NavItem[] }[] = [
  { label: "Workspace", items: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard.access" },
    { title: "Orders", href: "/orders", icon: ShoppingBag, permission: "orders.read" },
    { title: "Billing", href: "/billing", icon: CreditCard, permission: "orders.read" },
  ] },
  { label: "Catalog", items: [
    { title: "Menu", href: "/menu", icon: Package2, permission: "menu.view" },
    { title: "Categories", href: "/categories", icon: Shapes, permission: "category.manage" },
    { title: "Variations", href: "/variations", icon: SlidersHorizontal, permission: "menu.view" },
    { title: "Add-ons", href: "/addons", icon: PlusCircle, permission: "menu.view" },
  ] },
  { label: "Stock & kitchen", items: [
    { title: "Inventory", href: "/inventory", icon: Boxes, permission: "inventory.view" },
    { title: "Recipes", href: "/recipes", icon: BookOpenText, permission: "recipe.view" },
    { title: "Wastage", href: "/wastage", icon: Trash2, permission: "wastage.read" },
  ] },
  { label: "Insights", items: [
    { title: "Analytics", href: "/analytics", icon: BarChart3, permission: "analytics.read" },
    { title: "Reports", href: "/reports", icon: FileSpreadsheet, permission: "reports.read" },
  ] },
  { label: "Administration", items: [
    { title: "Team", href: "/users", icon: Users, permission: "users.read" },
    { title: "Audit logs", href: "/audit-logs", icon: ScrollText, permission: "audit.read" },
    { title: "Data export", href: "/data-exports", icon: Download, permission: "data.export" },
    { title: "Settings", href: "/settings/restaurant", icon: Settings, permission: "settings.read" },
  ] },
];
export const dashboardNav = dashboardGroups.flatMap(group => group.items);
