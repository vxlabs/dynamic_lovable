import { useState, useEffect } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { getCollection, addDocument, deleteDocument, orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import ImageManager from "@/components/admin/ImageManager";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, Image, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Project, PortfolioCategory } from "@/types";

type ProjectData = Omit<Project, "id" | "createdAt">;

const emptyProject: ProjectData = {
  title: "",
  description: "",
  images: [],
  category: "",
  order: 0,
};

const PortfolioAdmin = () => {
  const { data, loading, add, update, remove } = useFirestoreCollection<Project>("projects", orderBy("order"));
  const [categories, setCategories] = useState<(PortfolioCategory & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectData>(emptyProject);
  const [newCatName, setNewCatName] = useState("");
  const [imageManagerOpen, setImageManagerOpen] = useState(false);
  const { toast } = useToast();

  const fetchCategories = async () => {
    try {
      const cats = await getCollection<PortfolioCategory>("portfolioCategories", orderBy("name"));
      setCategories(cats);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openNew = () => {
    setEditId(null);
    setForm(emptyProject);
    setOpen(true);
  };

  const openEdit = (item: Project & { id: string }) => {
    setEditId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      images: item.images || [],
      category: item.category || "",
      order: item.order || 0,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (editId) await update(editId, form);
    else await add(form);
    setOpen(false);
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      await addDocument("portfolioCategories", { name: newCatName.trim(), slug: newCatName.trim().toLowerCase().replace(/\s+/g, "-") });
      setNewCatName("");
      await fetchCategories();
      toast({ title: "Category added" });
    } catch {
      toast({ title: "Error", description: "Failed to add category.", variant: "destructive" });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteDocument("portfolioCategories", id);
      await fetchCategories();
      toast({ title: "Category removed" });
    } catch {
      toast({ title: "Error", description: "Failed to remove category.", variant: "destructive" });
    }
  };

  const handleImageSelect = (url: string) => {
    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
  };

  const removeImage = (index: number) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const columns: Column<Project & { id: string }>[] = [
    { key: "title", header: "Title", sortable: true },
    {
      key: "category",
      header: "Category",
      render: (item) => <Badge variant="outline">{item.category || "—"}</Badge>,
    },
    {
      key: "images",
      header: "Images",
      render: (item) => <span className="text-muted-foreground">{(item.images || []).length} image(s)</span>,
    },
    { key: "order", header: "Order", sortable: true },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">PORTFOLIO</h1>
          <p className="mt-1 text-muted-foreground">Manage portfolio & gallery items.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setCatOpen(true)}>
            Categories
          </Button>
          <Button onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> New Item
          </Button>
        </div>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="title"
          searchPlaceholder="Search portfolio..."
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

      {/* Portfolio Item Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              {editId ? "EDIT ITEM" : "NEW ITEM"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Item title" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(val) => setForm({ ...form, category: val })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description..." rows={3} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Images</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => setImageManagerOpen(true)}>
                  <Image className="mr-1 h-4 w-4" /> Add Image
                </Button>
              </div>
              {form.images.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {form.images.map((url, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-[2px] border border-border">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {form.images.length === 0 && (
                <p className="text-sm text-muted-foreground">No images added yet.</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Order</Label>
              <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="w-24" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Categories Dialog */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">MANAGE CATEGORIES</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="New category name"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
              />
              <Button onClick={handleAddCategory} disabled={!newCatName.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1">
              {categories.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">No categories yet.</p>
              )}
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between rounded-[2px] border border-border px-3 py-2">
                  <span className="text-sm">{cat.name}</span>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteCategory(cat.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Manager */}
      <ImageManager open={imageManagerOpen} onClose={() => setImageManagerOpen(false)} onSelect={handleImageSelect} />
    </div>
  );
};

export default PortfolioAdmin;
