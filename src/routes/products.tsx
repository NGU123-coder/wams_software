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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StockBadge } from "@/components/StockBadge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Products — FORGE/MMS" },
      { name: "description", content: "Finished product inventory and stock levels." },
    ],
  }),
  component: () => (
    <RequireAuth>
      <ProductsPage />
    </RequireAuth>
  ),
});

interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  unit_price: number;
  stock_qty: number;
  reorder_level: number;
}

function ProductsPage() {
  const { role } = useAuth();
  const isAdmin = role === "admin";
  const [items, setItems] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems(data ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      sku: String(fd.get("sku")),
      name: String(fd.get("name")),
      description: String(fd.get("description") || "") || null,
      unit_price: Number(fd.get("unit_price")),
      stock_qty: Number(fd.get("stock_qty")),
      reorder_level: Number(fd.get("reorder_level")),
    };
    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Product updated" : "Product created");
    setOpen(false); setEditing(null); load();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); load();
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Finished goods inventory · SKU, pricing, stock."
        action={
          isAdmin && (
            <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
              <DialogTrigger asChild>
                <Button><Plus className="size-4 mr-2" />New product</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>SKU</Label><Input name="sku" required defaultValue={editing?.sku} className="mt-1.5 font-mono" /></div>
                    <div><Label>Name</Label><Input name="name" required defaultValue={editing?.name} className="mt-1.5" /></div>
                  </div>
                  <div><Label>Description</Label><Input name="description" defaultValue={editing?.description ?? ""} className="mt-1.5" /></div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Unit price</Label><Input name="unit_price" type="number" step="0.01" required defaultValue={editing?.unit_price ?? 0} className="mt-1.5 font-mono" /></div>
                    <div><Label>Stock qty</Label><Input name="stock_qty" type="number" required defaultValue={editing?.stock_qty ?? 0} className="mt-1.5 font-mono" /></div>
                    <div><Label>Reorder level</Label><Input name="reorder_level" type="number" required defaultValue={editing?.reorder_level ?? 10} className="mt-1.5 font-mono" /></div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">{editing ? "Save" : "Create"}</Button>
                  </DialogFooter>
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
              <TableHead className="w-32">SKU</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Reorder</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead className="w-24" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center text-muted-foreground py-6">Loading…</TableCell></TableRow>}
            {!loading && items.length === 0 && <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center text-muted-foreground py-6">No products yet.</TableCell></TableRow>}
            {items.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-right font-mono">${Number(p.unit_price).toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono">{p.stock_qty}</TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">{p.reorder_level}</TableCell>
                <TableCell><StockBadge qty={p.stock_qty} reorder={p.reorder_level} /></TableCell>
                {isAdmin && (
                  <TableCell>
                    <div className="flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="size-3.5" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => onDelete(p.id)}><Trash2 className="size-3.5" /></Button>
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
