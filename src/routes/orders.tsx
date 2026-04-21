import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Check, X, Truck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Orders — FORGE/MMS" },
      { name: "description", content: "Dealer orders, approvals, and fulfillment." },
    ],
  }),
  component: () => (
    <RequireAuth roles={["admin", "dealer"]}>
      <OrdersPage />
    </RequireAuth>
  ),
});

type OrderStatus = "pending" | "approved" | "rejected" | "fulfilled";
interface Product { id: string; sku: string; name: string; unit_price: number; stock_qty: number; }
interface OrderRow {
  id: string;
  quantity: number;
  unit_price: number;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  product_id: string;
  created_by: string;
  products: { sku: string; name: string } | null;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-muted text-muted-foreground",
  approved: "bg-success text-success-foreground",
  rejected: "bg-destructive text-destructive-foreground",
  fulfilled: "bg-accent text-accent-foreground",
};

function OrdersPage() {
  const { role, user } = useAuth();
  const isAdmin = role === "admin";
  const isDealer = role === "dealer";
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState<string>("");

  async function load() {
    const [o, p] = await Promise.all([
      supabase.from("orders").select("*, products(sku, name)").order("created_at", { ascending: false }),
      supabase.from("products").select("id, sku, name, unit_price, stock_qty"),
    ]);
    if (o.error) toast.error(o.error.message);
    setOrders((o.data as OrderRow[]) ?? []);
    setProducts(p.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !productId) return;
    const fd = new FormData(e.currentTarget);
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const payload = {
      product_id: productId,
      created_by: user.id,
      quantity: Number(fd.get("quantity")),
      unit_price: product.unit_price,
      notes: String(fd.get("notes") || "") || null,
    };
    const { error } = await supabase.from("orders").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success("Order submitted"); setOpen(false); setProductId(""); load();
  }

  async function setStatus(id: string, status: OrderStatus, order?: OrderRow) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }

    // If fulfilled, decrement product stock
    if (status === "fulfilled" && order) {
      const product = products.find((p) => p.id === order.product_id);
      if (product) {
        const newStock = Math.max(0, product.stock_qty - order.quantity);
        await supabase.from("products").update({ stock_qty: newStock }).eq("id", order.product_id);
      }
    }
    toast.success(`Order ${status}`); load();
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        description={isAdmin ? "Approve, reject, and fulfill incoming orders." : "Your submitted orders and their status."}
        action={
          isDealer && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button><Plus className="size-4 mr-2" />New order</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New order</DialogTitle></DialogHeader>
                <form onSubmit={onCreate} className="space-y-3">
                  <div>
                    <Label>Product</Label>
                    <Select value={productId} onValueChange={setProductId}>
                      <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select a product" /></SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            <span className="font-mono text-xs mr-2">{p.sku}</span>{p.name} · ${Number(p.unit_price).toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Quantity</Label><Input name="quantity" type="number" min="1" required defaultValue={1} className="mt-1.5 font-mono" /></div>
                  <div><Label>Notes</Label><Input name="notes" className="mt-1.5" /></div>
                  <DialogFooter><Button type="submit" disabled={!productId}>Submit order</Button></DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )
        }
      />
      <Card className="bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 && <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="text-center text-muted-foreground py-6">No orders yet.</TableCell></TableRow>}
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="font-medium">{o.products?.name ?? "—"}</div>
                  <div className="font-mono text-xs text-muted-foreground">{o.products?.sku}</div>
                </TableCell>
                <TableCell className="text-right font-mono">{o.quantity}</TableCell>
                <TableCell className="text-right font-mono">${(o.quantity * Number(o.unit_price)).toFixed(2)}</TableCell>
                <TableCell><Badge className={`${STATUS_STYLE[o.status]} uppercase font-mono text-[10px]`}>{o.status}</Badge></TableCell>
                {isAdmin && (
                  <TableCell>
                    <div className="flex gap-1 justify-end">
                      {o.status === "pending" && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setStatus(o.id, "approved")}><Check className="size-3.5 mr-1" />Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => setStatus(o.id, "rejected")}><X className="size-3.5 mr-1" />Reject</Button>
                        </>
                      )}
                      {o.status === "approved" && (
                        <Button size="sm" onClick={() => setStatus(o.id, "fulfilled", o)}><Truck className="size-3.5 mr-1" />Fulfill</Button>
                      )}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
