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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dealers")({
  head: () => ({
    meta: [
      { title: "Dealers — FORGE/MMS" },
      { name: "description", content: "Manage dealer accounts and contacts." },
    ],
  }),
  component: () => (
    <RequireAuth roles={["admin"]}>
      <DealersPage />
    </RequireAuth>
  ),
});

interface Dealer { id: string; name: string; email: string | null; phone: string | null; address: string | null; }

function DealersPage() {
  const [items, setItems] = useState<Dealer[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Dealer | null>(null);

  async function load() {
    const { data, error } = await supabase.from("dealers").select("*").order("created_at", { ascending: false });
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
    };
    const { error } = editing
      ? await supabase.from("dealers").update(payload).eq("id", editing.id)
      : await supabase.from("dealers").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Dealer updated" : "Dealer created");
    setOpen(false); setEditing(null); load();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this dealer?")) return;
    const { error } = await supabase.from("dealers").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); load();
  }

  return (
    <div>
      <PageHeader
        title="Dealers"
        description="Customer accounts that place orders."
        action={
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
            <DialogTrigger asChild><Button><Plus className="size-4 mr-2" />New dealer</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editing ? "Edit dealer" : "New dealer"}</DialogTitle></DialogHeader>
              <form onSubmit={onSubmit} className="space-y-3">
                <div><Label>Name</Label><Input name="name" required defaultValue={editing?.name} className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Email</Label><Input name="email" type="email" defaultValue={editing?.email ?? ""} className="mt-1.5" /></div>
                  <div><Label>Phone</Label><Input name="phone" defaultValue={editing?.phone ?? ""} className="mt-1.5" /></div>
                </div>
                <div><Label>Address</Label><Input name="address" defaultValue={editing?.address ?? ""} className="mt-1.5" /></div>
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
              <TableHead>Address</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">No dealers yet.</TableCell></TableRow>}
            {items.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell className="text-muted-foreground">{d.email}</TableCell>
                <TableCell className="font-mono text-xs">{d.phone}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{d.address}</TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(d); setOpen(true); }}><Pencil className="size-3.5" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(d.id)}><Trash2 className="size-3.5" /></Button>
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
