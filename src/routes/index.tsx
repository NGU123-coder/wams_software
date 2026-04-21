import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Factory, ShieldCheck, Boxes, LineChart, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FORGE/MMS — Manufacturing Management System" },
      {
        name: "description",
        content:
          "End-to-end manufacturing operations: inventory, dealers, suppliers, orders, and production — in one industrial workspace.",
      },
      { property: "og:title", content: "FORGE/MMS — Manufacturing Management System" },
      {
        property: "og:description",
        content:
          "End-to-end manufacturing operations: inventory, dealers, suppliers, orders, and production.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) navigate({ to: "/dashboard" });
  }, [loading, session, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-md bg-primary flex items-center justify-center">
              <Factory className="size-4 text-primary-foreground" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">FORGE/MMS</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Manufacturing Suite
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground mb-6">
            <span className="size-1.5 rounded-full bg-accent" />
            v1.0 · Lovable Cloud backend
          </div>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight max-w-3xl leading-[1.05]">
            The control room for your{" "}
            <span className="text-accent">manufacturing floor</span>.
          </h1>
          <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-2xl">
            FORGE/MMS unifies inventory, dealer orders, supplier quotations and production
            into one operations workspace — built for admins, dealers and suppliers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup">
              <Button size="lg">Create an account</Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">Sign in</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden">
          {[
            { icon: Boxes, title: "Inventory control", body: "Real-time product and parts stock with reorder thresholds." },
            { icon: Users, title: "Dealer orders", body: "Approval workflow for incoming dealer demand." },
            { icon: ShieldCheck, title: "Role-based access", body: "Admin, dealer and supplier portals secured by RLS." },
            { icon: LineChart, title: "Production-ready", body: "Built on TanStack Start + Lovable Cloud (Postgres)." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-card p-6">
              <Icon className="size-5 text-accent mb-3" />
              <div className="text-sm font-semibold">{title}</div>
              <div className="text-xs text-muted-foreground mt-1">{body}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-muted-foreground flex justify-between">
          <span>© FORGE/MMS</span>
          <span className="font-mono">build.v1.0</span>
        </div>
      </footer>
    </div>
  );
}
