import { useState, useEffect } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { getCollection, orderBy, generateSlug } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Pencil, Trash2, Image } from "lucide-react";
import ImageManager from "@/components/admin/ImageManager";
import RichTextEditor from "@/components/admin/RichTextEditor";
import type { Blog, FormDefinition } from "@/types";

type BlogData = Omit<Blog, "id" | "createdAt" | "publishedAt"> & {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImage: string;
  canonicalUrl: string;
  formId?: string;
};

const emptyBlog: BlogData = {
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  featuredImage: "",
  categoryId: "",
  tags: [],
  status: "draft",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  ogImage: "",
  canonicalUrl: "",
  formId: "",
};

const BlogsAdmin = () => {
  const { data, loading, add, update, remove } = useFirestoreCollection<Blog>("blogs", orderBy("createdAt"));
  const [forms, setForms] = useState<(FormDefinition & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<BlogData>(emptyBlog);
  const [tagsInput, setTagsInput] = useState("");
  const [showSeo, setShowSeo] = useState(false);
  const [imagePicker, setImagePicker] = useState(false);

  useEffect(() => {
    getCollection<FormDefinition>("forms", orderBy("createdAt"))
      .then((f) => setForms(f.filter((x) => x.status === "active")))
      .catch(console.error);
  }, []);

  const openNew = () => {
    setEditId(null);
    setForm(emptyBlog);
    setTagsInput("");
    setOpen(true);
  };

  const openEdit = (blog: Blog & { id: string }) => {
    setEditId(blog.id);
    const blogAny = blog as any;
    setForm({
      title: blog.title,
      slug: blog.slug,
      content: blog.content,
      excerpt: blog.excerpt || "",
      featuredImage: blog.featuredImage || "",
      categoryId: blog.categoryId || "",
      tags: blog.tags || [],
      status: blog.status,
      seoTitle: blogAny.seoTitle || "",
      seoDescription: blogAny.seoDescription || "",
      seoKeywords: blogAny.seoKeywords || "",
      ogImage: blogAny.ogImage || "",
      canonicalUrl: blogAny.canonicalUrl || "",
      formId: blogAny.formId || "",
    });
    setTagsInput((blog.tags || []).join(", "));
    setOpen(true);
  };

  const handleSave = async () => {
    const slug = form.slug || generateSlug(form.title);
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { ...form, slug, tags };
    if (editId) {
      await update(editId, payload);
    } else {
      await add(payload);
    }
    setOpen(false);
  };

  const columns: Column<Blog & { id: string }>[] = [
    { key: "title", header: "Title", sortable: true },
    { key: "slug", header: "Slug" },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <Badge variant={item.status === "published" ? "default" : "secondary"}>
          {item.status}
        </Badge>
      ),
    },
    {
      key: "tags",
      header: "Tags",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {(item.tags || []).slice(0, 3).map((t) => (
            <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">BLOGS</h1>
          <p className="mt-1 text-muted-foreground">Manage blog posts.</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> New Post
        </Button>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="title"
          searchPlaceholder="Search posts..."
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              {editId ? "EDIT POST" : "NEW POST"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value, slug: generateSlug(e.target.value) })}
                  placeholder="Post title"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="post-slug" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={form.status === "published"}
                onCheckedChange={(v) => setForm({ ...form, status: v ? "published" : "draft" })}
              />
              <Label>{form.status === "published" ? "Published" : "Draft"}</Label>
            </div>

            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Short excerpt..." rows={2} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Featured Image</Label>
                <div className="flex gap-2">
                  <Input value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} placeholder="https://..." className="flex-1" />
                  <Button variant="outline" size="icon" type="button" onClick={() => setImagePicker(true)} title="Browse images">
                    <Image className="h-4 w-4" />
                  </Button>
                </div>
                {form.featuredImage && <img src={form.featuredImage} alt="Preview" className="h-20 rounded border border-border object-cover" />}
              </div>
              <div className="space-y-2">
                <Label>Tags (comma separated)</Label>
                <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="fitness, health, tips" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Content</Label>
              <RichTextEditor key={editId || "new"} content={form.content} onChange={(html) => setForm((prev) => ({ ...prev, content: html }))} />
            </div>

            {/* Form Widget */}
            <div className="space-y-2">
              <Label>Embed Form (optional)</Label>
              <Select value={form.formId || "none"} onValueChange={(v) => setForm({ ...form, formId: v === "none" ? "" : v })}>
                <SelectTrigger><SelectValue placeholder="No form" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No form</SelectItem>
                  {forms.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Selected form will appear at the bottom of the blog post.</p>
            </div>

            <div>
              <Button variant="outline" size="sm" onClick={() => setShowSeo(!showSeo)}>
                {showSeo ? "Hide SEO Fields" : "Show SEO Fields"}
              </Button>
              {showSeo && (
                <div className="mt-4 space-y-4 rounded-lg border border-border p-4">
                  <div className="space-y-2">
                    <Label>SEO Title</Label>
                    <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="SEO title" />
                  </div>
                  <div className="space-y-2">
                    <Label>SEO Description</Label>
                    <Textarea value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="Meta description" />
                  </div>
                  <div className="space-y-2">
                    <Label>SEO Keywords</Label>
                    <Input value={form.seoKeywords} onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })} placeholder="keyword1, keyword2" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>OG Image URL</Label>
                      <Input value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} placeholder="https://..." />
                    </div>
                    <div className="space-y-2">
                      <Label>Canonical URL</Label>
                      <Input value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} placeholder="https://..." />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImageManager
        open={imagePicker}
        onClose={() => setImagePicker(false)}
        onSelect={(url) => setForm((prev) => ({ ...prev, featuredImage: url }))}
      />
    </div>
  );
};

export default BlogsAdmin;
