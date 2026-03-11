import { useState } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import type { SocialLink } from "@/types";

const platforms = [
  "Facebook", "Instagram", "Twitter", "YouTube", "TikTok",
  "LinkedIn", "Pinterest", "Snapchat", "WhatsApp", "Telegram", "Other",
];

type SocialData = Omit<SocialLink, "id">;

const emptySocial: SocialData = { platform: "", url: "", icon: "", order: 0 };

const SocialLinksAdmin = () => {
  const { data, loading, add, update, remove } = useFirestoreCollection<SocialLink>("social_links", orderBy("order"));
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<SocialData>(emptySocial);

  const openNew = () => { setEditId(null); setForm(emptySocial); setOpen(true); };

  const openEdit = (item: SocialLink & { id: string }) => {
    setEditId(item.id);
    setForm({ platform: item.platform, url: item.url, icon: item.icon || "", order: item.order });
    setOpen(true);
  };

  const handleSave = async () => {
    if (editId) await update(editId, form);
    else await add(form);
    setOpen(false);
  };

  const columns: Column<SocialLink & { id: string }>[] = [
    { key: "platform", header: "Platform", sortable: true },
    {
      key: "url",
      header: "URL",
      render: (item) => (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate max-w-xs block">
          {item.url}
        </a>
      ),
    },
    { key: "order", header: "Order", sortable: true },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">SOCIAL LINKS</h1>
          <p className="mt-1 text-muted-foreground">Manage social media links.</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> New Link
        </Button>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="platform"
          searchPlaceholder="Search platforms..."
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
              {editId ? "EDIT SOCIAL LINK" : "NEW SOCIAL LINK"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
                <SelectContent>
                  {platforms.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://instagram.com/irongym" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Icon (optional)</Label>
                <Input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="lucide icon name" />
              </div>
              <div className="space-y-2">
                <Label>Order</Label>
                <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.platform || !form.url}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SocialLinksAdmin;
