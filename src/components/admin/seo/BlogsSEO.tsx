import { useState } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy, updateDocument } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, Column } from "@/components/admin/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Edit2, Sparkles, Loader2, Check } from "lucide-react";
import { fetchSEOSuggestions, type SEOSuggestion } from "@/lib/seoAI";
import type { Blog } from "@/types";

type BlogWithSEO = Blog & {
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
};

interface SEOForm {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImage: string;
  canonicalUrl: string;
}

const BlogsSEO = () => {
  const { data, loading, refresh } = useFirestoreCollection<BlogWithSEO>("blogs", orderBy("createdAt"));
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<(BlogWithSEO & { id: string }) | null>(null);
  const [form, setForm] = useState<SEOForm>({ seoTitle: "", seoDescription: "", seoKeywords: "", ogImage: "", canonicalUrl: "" });
  const [saving, setSaving] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<SEOSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { toast } = useToast();

  const openEdit = (item: BlogWithSEO & { id: string }) => {
    setEditItem(item);
    setForm({
      seoTitle: item.seoTitle || "",
      seoDescription: item.seoDescription || "",
      seoKeywords: item.seoKeywords || "",
      ogImage: item.ogImage || item.featuredImage || "",
      canonicalUrl: item.canonicalUrl || "",
    });
    setSuggestions([]);
    setShowSuggestions(false);
    setOpen(true);
  };

  const handleSave = async () => {
    if (!editItem) return;
    setSaving(true);
    try {
      await updateDocument("blogs", editItem.id, form);
      toast({ title: "Saved", description: `SEO updated for "${editItem.title}".` });
      setOpen(false);
      refresh();
    } catch {
      toast({ title: "Error", description: "Failed to save SEO data.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleAISuggest = async () => {
    if (!editItem) return;
    setSuggesting(true);
    setSuggestions([]);
    setShowSuggestions(false);
    try {
      const results = await fetchSEOSuggestions({
        title: editItem.title,
        slug: editItem.slug,
        contentPreview: (editItem.content || "").replace(/<[^>]*>/g, "").substring(0, 500),
        tags: (editItem.tags || []).join(", "),
        currentSeoTitle: form.seoTitle,
        currentDescription: form.seoDescription,
      });
      setSuggestions(results);
      setShowSuggestions(true);
    } catch (err: any) {
      if (err.message === "NO_API_KEY") {
        toast({ title: "No API Key", description: "Please add your Gemini API key in the API Keys tab first.", variant: "destructive" });
      } else if (err.message?.startsWith("RATE_LIMITED")) {
        toast({ title: "Rate Limited", description: err.message.replace("RATE_LIMITED: ", ""), variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to get AI suggestions. Check your API key.", variant: "destructive" });
      }
    } finally {
      setSuggesting(false);
    }
  };

  const applySuggestion = (s: SEOSuggestion) => {
    setForm((prev) => ({
      ...prev,
      seoTitle: s.seoTitle,
      seoDescription: s.seoDescription,
      seoKeywords: s.seoKeywords,
    }));
    setShowSuggestions(false);
    toast({ title: "Applied", description: "Suggestion applied. Review and save." });
  };

  const columns: Column<BlogWithSEO & { id: string }>[] = [
    { key: "title", header: "Blog Title", sortable: true },
    { key: "slug", header: "Slug" },
    {
      key: "seoTitle",
      header: "SEO Title",
      render: (item) => (
        <span className="text-sm text-muted-foreground">{item.seoTitle || <Badge variant="outline">Not set</Badge>}</span>
      ),
    },
    {
      key: "seoDescription",
      header: "Meta Description",
      render: (item) => (
        <span className="text-sm text-muted-foreground line-clamp-1 max-w-[200px]">
          {item.seoDescription || <Badge variant="outline">Not set</Badge>}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <Badge variant={item.status === "published" ? "default" : "secondary"}>{item.status}</Badge>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Manage SEO metadata for all your blog posts.</p>
      <DataTable
        columns={columns}
        data={data}
        searchKey="title"
        searchPlaceholder="Search blogs..."
        loading={loading}
        actions={(item) => (
          <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
            <Edit2 className="h-4 w-4" />
          </Button>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              SEO — {editItem?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={handleAISuggest} disabled={suggesting}>
                {suggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                {suggesting ? "Generating..." : "AI Suggest (5 options)"}
              </Button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="space-y-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="text-sm font-medium text-primary">✨ Pick a suggestion to apply:</p>
                {suggestions.map((s, i) => (
                  <Card key={i} className="cursor-pointer transition-colors hover:border-primary/50" onClick={() => applySuggestion(s)}>
                    <CardContent className="p-3 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">
                            <span className="text-muted-foreground mr-1">#{i + 1}</span>
                            {s.seoTitle}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{s.seoDescription}</p>
                          <p className="text-xs text-muted-foreground/70 mt-1 italic">{s.seoKeywords}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Label>SEO Title</Label>
              <Input value={form.seoTitle} onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))} placeholder="Blog title for search engines" />
              <p className="text-xs text-muted-foreground">{form.seoTitle.length}/60 characters</p>
            </div>
            <div className="space-y-2">
              <Label>Meta Description</Label>
              <Textarea value={form.seoDescription} onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))} rows={3} placeholder="Brief description for search results" />
              <p className="text-xs text-muted-foreground">{form.seoDescription.length}/155 characters</p>
            </div>
            <div className="space-y-2">
              <Label>Keywords</Label>
              <Input value={form.seoKeywords} onChange={(e) => setForm((p) => ({ ...p, seoKeywords: e.target.value }))} placeholder="keyword1, keyword2, keyword3" />
            </div>
            <div className="space-y-2">
              <Label>OG Image URL</Label>
              <Input value={form.ogImage} onChange={(e) => setForm((p) => ({ ...p, ogImage: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Canonical URL</Label>
              <Input value={form.canonicalUrl} onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))} placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BlogsSEO;
