import { useState } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { NavigationItem } from "@/types";

type NavData = Omit<NavigationItem, "id">;

const emptyNav: NavData = {
  label: "",
  url: "",
  parentId: null,
  position: "header",
  order: 0,
  target: "_self",
};

const NavigationAdmin = () => {
  const { data, loading, add, update, remove } = useFirestoreCollection<NavigationItem>("navigation_items", orderBy("order"));
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<NavData>(emptyNav);

  const openNew = () => { setEditId(null); setForm(emptyNav); setOpen(true); };

  const openEdit = (item: NavigationItem & { id: string }) => {
    setEditId(item.id);
    setForm({
      label: item.label,
      url: item.url,
      parentId: item.parentId || null,
      position: item.position,
      order: item.order,
      target: item.target,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (editId) await update(editId, form);
    else await add(form);
    setOpen(false);
  };

  const columns: Column<NavigationItem & { id: string }>[] = [
    { key: "label", header: "Label", sortable: true },
    { key: "url", header: "URL" },
    {
      key: "position",
      header: "Position",
      render: (item) => <Badge variant="outline">{item.position}</Badge>,
    },
    { key: "order", header: "Order", sortable: true },
    {
      key: "target",
      header: "Target",
      render: (item) => <span className="text-xs text-muted-foreground">{item.target}</span>,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">NAVIGATION</h1>
          <p className="mt-1 text-muted-foreground">Manage header & footer menus.</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> New Item
        </Button>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="label"
          searchPlaceholder="Search navigation..."
          loading={loading}
          actions={(item) => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(item.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )}
        />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              {editId ? "EDIT NAV ITEM" : "NEW NAV ITEM"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Label</Label>
                <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Menu label" />
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="/about" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={form.position} onValueChange={(v) => setForm({ ...form, position: v as "header" | "footer" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="header">Header</SelectItem>
                    <SelectItem value="footer">Footer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target</Label>
                <Select value={form.target} onValueChange={(v) => setForm({ ...form, target: v as "_self" | "_blank" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_self">Same Tab</SelectItem>
                    <SelectItem value="_blank">New Tab</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Order</Label>
                <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Parent Item (optional)</Label>
              <Select value={form.parentId || "none"} onValueChange={(v) => setForm({ ...form, parentId: v === "none" ? null : v })}>
                <SelectTrigger><SelectValue placeholder="None (top level)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (top level)</SelectItem>
                  {data.filter((d) => d.id !== editId).map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.label || !form.url}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NavigationAdmin;
