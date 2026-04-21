import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Package,
  Wrench,
  Users,
  Truck,
  ClipboardList,
  LogOut,
  Factory,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: AppRole[];
}

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "dealer", "supplier"] },
  { to: "/products", label: "Products", icon: Package, roles: ["admin", "dealer", "supplier"] },
  { to: "/parts", label: "Parts", icon: Wrench, roles: ["admin", "supplier"] },
  { to: "/dealers", label: "Dealers", icon: Users, roles: ["admin"] },
  { to: "/suppliers", label: "Suppliers", icon: Truck, roles: ["admin"] },
  { to: "/orders", label: "Orders", icon: ClipboardList, roles: ["admin", "dealer"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const items = NAV.filter((n) => role && n.roles.includes(role));

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="px-5 py-5 border-b border-sidebar-border flex items-center gap-2">
          <div className="size-8 rounded-md bg-sidebar-primary flex items-center justify-center">
            <Factory className="size-4 text-sidebar-primary-foreground" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">FORGE/MMS</div>
            <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
              Manufacturing Suite
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map((item) => {
            const active = location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-3 py-4 border-t border-sidebar-border space-y-2">
          <div className="px-2 text-xs">
            <div className="truncate text-sidebar-foreground">{user?.email}</div>
            {role && (
              <Badge variant="outline" className="mt-1 border-sidebar-border text-sidebar-foreground/80 uppercase text-[10px]">
                {role}
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={async () => {
              await signOut();
              navigate({ to: "/login" });
            }}
          >
            <LogOut className="size-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b border-border bg-card px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Factory className="size-4 text-primary" />
            <span className="font-semibold text-sm">FORGE/MMS</span>
          </div>
          <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate({ to: "/login" }); }}>
            <LogOut className="size-4" />
          </Button>
        </header>
        <nav className="md:hidden border-b border-border bg-card px-2 py-2 flex gap-1 overflow-x-auto">
          {items.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "px-3 py-1.5 rounded text-xs whitespace-nowrap",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-4 md:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-border">
      <div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
          Module
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
