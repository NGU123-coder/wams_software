import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Package, Wrench, Users, Truck, ClipboardList, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FORGE/MMS" },
      { name: "description", content: "Operations overview for your role." },
    ],
  }),
  component: () => (
    <RequireAuth>
      <DashboardPage />
    </RequireAuth>
  ),
});

interface Stats {
  products: number;
  parts: number;
  dealers: number;
  suppliers: number;
  orders: number;
  lowStock: number;
}

function DashboardPage() {
  const { role, user } = useAuth();
  const [stats, setStats] = useState<Stats>({ products: 0, parts: 0, dealers: 0, suppliers: 0, orders: 0, lowStock: 0 });

  useEffect(() => {
    (async () => {
      const [products, parts, dealers, suppliers, orders, lowStockProducts] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("parts").select("*", { count: "exact", head: true }),
        supabase.from("dealers").select("*", { count: "exact", head: true }),
        supabase.from("suppliers").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("products").select("id, stock_qty, reorder_level"),
      ]);
      const low = (lowStockProducts.data ?? []).filter((p) => p.stock_qty <= p.reorder_level).length;
      setStats({
        products: products.count ?? 0,
        parts: parts.count ?? 0,
        dealers: dealers.count ?? 0,
        suppliers: suppliers.count ?? 0,
        orders: orders.count ?? 0,
        lowStock: low,
      });
    })();
  }, []);

  const cards = [
    { label: "Products", value: stats.products, icon: Package },
    { label: "Parts", value: stats.parts, icon: Wrench, hidden: role === "dealer" },
    { label: "Dealers", value: stats.dealers, icon: Users, hidden: role !== "admin" },
    { label: "Suppliers", value: stats.suppliers, icon: Truck, hidden: role !== "admin" },
    { label: "Orders", value: stats.orders, icon: ClipboardList, hidden: role === "supplier" },
    { label: "Low stock", value: stats.lowStock, icon: AlertTriangle, accent: true },
  ].filter((c) => !c.hidden);

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.email?.split("@")[0] ?? ""}`}
        description={`Operations overview · role: ${role ?? "—"}`}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <Card key={label} className="p-4 bg-card">
            <div className="flex items-center justify-between">
              <Icon className={`size-4 ${accent ? "text-destructive" : "text-muted-foreground"}`} />
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
            </div>
            <div className={`mt-3 text-3xl font-mono font-semibold ${accent && value > 0 ? "text-destructive" : "text-foreground"}`}>
              {value}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-4">
        <Card className="p-6 bg-card">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">SRS Modules — v1</div>
          <ul className="text-sm space-y-1.5 text-foreground/90">
            <li>✓ Authentication & RBAC (admin · dealer · supplier)</li>
            <li>✓ Inventory (Products + Parts) with reorder thresholds</li>
            <li>✓ Dealer & Supplier directories</li>
            <li>✓ Order workflow (request → approve/reject → fulfill)</li>
          </ul>
        </Card>
        <Card className="p-6 bg-card">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Roadmap</div>
          <ul className="text-sm space-y-1.5 text-muted-foreground">
            <li>· Quotation comparison engine</li>
            <li>· Production trigger (demand + stock heuristics)</li>
            <li>· Transactions ledger + analytics charts</li>
            <li>· AI replenishment & supplier recommendation</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
