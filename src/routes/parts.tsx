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

export const Route = createFileRoute("/parts")({
  head: () => ({
    meta: [
      { title: "Parts — FORGE/MMS" },
      { name: "description", content: "Raw parts inventory and reorder thresholds." },
    ],
  }),
  component: () => (
    <RequireAuth roles={["admin", "supplier"]}>
      <PartsPage />
    </RequireAuth>
  ),
});

interface Part { id: string; sku: string; name: string; description: string | null; stock_qty: number; reorder_level: number; }

function PartsPage() {
  const { role } = useAuth();
  const isAdmin = role === "admin";
  const [items, setItems] = useState<Part[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Part | null>(null);

  async function load() {
    const { data, error } = await supabase.from("parts").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      sku: String(fd.get("sku")),
      name: String(fd.get("name")),
      description: String(fd.get("description") || "") || null,
      stock_qty: Number(fd.get("stock_qty")),
      reorder_level: Number(fd.get("reorder_level")),
    };
    const { error } = editing
      ? await supabase.from("parts").update(payload).eq("id", editing.id)
      : await supabase.from("parts").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Part updated" : "Part created");
    setOpen(false); setEditing(null); load();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this part?")) return;
    const { error } = await supabase.from("parts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); load();
  }

  return (
    <div>
      <PageHeader
        title="Parts"
        description="Raw parts inventory used in production."
        action={
          isAdmin && (
            <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
              <DialogTrigger asChild><Button><Plus className="size-4 mr-2" />New part</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editing ? "Edit part" : "New part"}</DialogTitle></DialogHeader>
                <form onSubmit={onSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>SKU</Label><Input name="sku" required defaultValue={editing?.sku} className="mt-1.5 font-mono" /></div>
                    <div><Label>Name</Label><Input name="name" required defaultValue={editing?.name} className="mt-1.5" /></div>
                  </div>
                  <div><Label>Description</Label><Input name="description" defaultValue={editing?.description ?? ""} className="mt-1.5" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Stock qty</Label><Input name="stock_qty" type="number" required defaultValue={editing?.stock_qty ?? 0} className="mt-1.5 font-mono" /></div>
                    <div><Label>Reorder level</Label><Input name="reorder_level" type="number" required defaultValue={editing?.reorder_level ?? 20} className="mt-1.5 font-mono" /></div>
                  </div>
                  <DialogFooter><Button type="submit">{editing ? "Save" : "Create"}</Button></DialogFooter>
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
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Reorder</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead className="w-24" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="text-center text-muted-foreground py-6">No parts yet.</TableCell></TableRow>}
            {items.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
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
