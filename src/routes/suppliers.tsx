import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeader } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/suppliers")({
  head: () => ({
    meta: [
      { title: "Suppliers — FORGE/MMS" },
      { name: "description", content: "Manage supplier accounts and ratings." },
    ],
  }),
  component: () => (
    <RequireAuth roles={["admin"]}>
      <SuppliersPage />
    </RequireAuth>
  ),
});

interface Supplier { id: string; name: string; email: string | null; phone: string | null; address: string | null; rating: number | null; }

function SuppliersPage() {
  const [items, setItems] = useState<Supplier[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);

  async function load() {
    const { data, error } = await supabase.from("suppliers").select("*").order("rating", { ascending: false });
    if (error) toast.error(error.message);
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name")),
      email: String(fd.get("email") || "") || null,
      phone: String(fd.get("phone") || "") || null,
      address: String(fd.get("address") || "") || null,
      rating: Number(fd.get("rating") || 0),
    };
    const { error } = editing
      ? await supabase.from("suppliers").update(payload).eq("id", editing.id)
      : await supabase.from("suppliers").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Supplier updated" : "Supplier created");
    setOpen(false); setEditing(null); load();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this supplier?")) return;
    const { error } = await supabase.from("suppliers").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); load();
  }

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description="Vendor accounts that supply parts."
        action={
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
            <DialogTrigger asChild><Button><Plus className="size-4 mr-2" />New supplier</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editing ? "Edit supplier" : "New supplier"}</DialogTitle></DialogHeader>
              <form onSubmit={onSubmit} className="space-y-3">
                <div><Label>Name</Label><Input name="name" required defaultValue={editing?.name} className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Email</Label><Input name="email" type="email" defaultValue={editing?.email ?? ""} className="mt-1.5" /></div>
                  <div><Label>Phone</Label><Input name="phone" defaultValue={editing?.phone ?? ""} className="mt-1.5" /></div>
                </div>
                <div><Label>Address</Label><Input name="address" defaultValue={editing?.address ?? ""} className="mt-1.5" /></div>
                <div><Label>Rating (0-5)</Label><Input name="rating" type="number" step="0.1" min="0" max="5" defaultValue={editing?.rating ?? 0} className="mt-1.5 font-mono" /></div>
                <DialogFooter><Button type="submit">{editing ? "Save" : "Create"}</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <Card className="bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">No suppliers yet.</TableCell></TableRow>}
            {items.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-muted-foreground">{s.email}</TableCell>
                <TableCell className="font-mono text-xs">{s.phone}</TableCell>
                <TableCell><span className="font-mono inline-flex items-center gap-1"><Star className="size-3 text-accent" />{Number(s.rating ?? 0).toFixed(1)}</span></TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(s); setOpen(true); }}><Pencil className="size-3.5" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(s.id)}><Trash2 className="size-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
