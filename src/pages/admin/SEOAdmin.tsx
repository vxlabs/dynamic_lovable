import { useState, useEffect } from "react";
import { getDocument, setDocument } from "@/lib/firestore";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, Column } from "@/components/admin/DataTable";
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
import { useToast } from "@/hooks/use-toast";
import { Save, Plus, Trash2, Edit2 } from "lucide-react";
import type { SEOSettings, Redirect } from "@/types";
import PagesSEO from "@/components/admin/seo/PagesSEO";
import BlogsSEO from "@/components/admin/seo/BlogsSEO";
import APIKeysSettings from "@/components/admin/seo/APIKeysSettings";

const defaultSEO: SEOSettings = {
  siteTitle: "IronGym",
  titleTemplate: "%s | IronGym",
  defaultDescription: "Premium fitness center offering world-class training, classes, and personal coaching.",
  defaultOgImage: "",
  robotsTxt: "User-agent: *\nAllow: /\nSitemap: /sitemap.xml",
  analyticsId: "",
  tagManagerId: "",
  schemaOrgData: {
    "@context": "https://schema.org",
    "@type": "GymOrSportsActivityLocation",
    name: "IronGym",
    description: "Premium fitness center",
    url: "",
  },
};

const emptyRedirect = { fromPath: "", toPath: "", type: 301 as 301 | 302 };

const SEOAdmin = () => {
  const [seo, setSeo] = useState<SEOSettings>(defaultSEO);
  const [saving, setSaving] = useState(false);
  const [schemaText, setSchemaText] = useState("");
  const { toast } = useToast();

  // Redirects
  const { data: redirects, loading: redirectsLoading, add: addRedirect, update: updateRedirect, remove: removeRedirect } =
    useFirestoreCollection<Redirect>("redirects", orderBy("fromPath"));
  const [redirectDialog, setRedirectDialog] = useState(false);
  const [editingRedirect, setEditingRedirect] = useState<(Redirect & { id: string }) | null>(null);
  const [redirectForm, setRedirectForm] = useState(emptyRedirect);

  useEffect(() => {
    (async () => {
      const doc = await getDocument<SEOSettings>("settings", "seo");
      if (doc) {
        const { id, ...rest } = doc;
        setSeo({ ...defaultSEO, ...rest });
        setSchemaText(JSON.stringify(rest.schemaOrgData || defaultSEO.schemaOrgData, null, 2));
      } else {
        setSchemaText(JSON.stringify(defaultSEO.schemaOrgData, null, 2));
      }
    })();
  }, []);

  const handleSaveSEO = async () => {
    setSaving(true);
    try {
      let parsedSchema = seo.schemaOrgData;
      try {
        parsedSchema = JSON.parse(schemaText);
      } catch {
        toast({ title: "Invalid JSON", description: "Schema.org data has invalid JSON.", variant: "destructive" });
        setSaving(false);
        return;
      }
      await setDocument("settings", "seo", { ...seo, schemaOrgData: parsedSchema });
      setSeo((prev) => ({ ...prev, schemaOrgData: parsedSchema }));
      toast({ title: "Saved", description: "SEO settings updated." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to save SEO settings.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const openRedirectDialog = (item?: Redirect & { id: string }) => {
    if (item) {
      setEditingRedirect(item);
      setRedirectForm({ fromPath: item.fromPath, toPath: item.toPath, type: item.type });
    } else {
      setEditingRedirect(null);
      setRedirectForm(emptyRedirect);
    }
    setRedirectDialog(true);
  };

  const handleSaveRedirect = async () => {
    if (!redirectForm.fromPath || !redirectForm.toPath) return;
    if (editingRedirect) {
      await updateRedirect(editingRedirect.id, redirectForm);
    } else {
      await addRedirect(redirectForm);
    }
    setRedirectDialog(false);
    toast({ title: "Saved", description: "Redirect saved." });
  };

  const redirectColumns: Column<Redirect & { id: string }>[] = [
    { key: "fromPath", header: "From Path", sortable: true },
    { key: "toPath", header: "To Path" },
    { key: "type", header: "Type", render: (item) => <span>{item.type}</span> },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wider">SEO SETTINGS</h1>
      <p className="mt-1 text-muted-foreground">Manage global SEO, meta tags, schema data, and redirects.</p>

      <Tabs defaultValue="general" className="mt-6">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pages">Pages SEO</TabsTrigger>
          <TabsTrigger value="blogs">Blogs SEO</TabsTrigger>
          <TabsTrigger value="schema">Schema / JSON-LD</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="robots">Robots.txt</TabsTrigger>
          <TabsTrigger value="redirects">Redirects</TabsTrigger>
          <TabsTrigger value="apikeys">API Keys</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4 space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-display tracking-wider text-lg">META DEFAULTS</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Site Title</Label>
                  <Input value={seo.siteTitle} onChange={(e) => setSeo((p) => ({ ...p, siteTitle: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Title Template</Label>
                  <Input value={seo.titleTemplate} onChange={(e) => setSeo((p) => ({ ...p, titleTemplate: e.target.value }))} placeholder="%s | SiteName" />
                  <p className="text-xs text-muted-foreground">Use %s for the page title</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Default Meta Description</Label>
                <Textarea value={seo.defaultDescription} onChange={(e) => setSeo((p) => ({ ...p, defaultDescription: e.target.value }))} rows={3} />
                <p className="text-xs text-muted-foreground">{seo.defaultDescription.length}/160 characters</p>
              </div>
              <div className="space-y-2">
                <Label>Default OG Image URL</Label>
                <Input value={seo.defaultOgImage} onChange={(e) => setSeo((p) => ({ ...p, defaultOgImage: e.target.value }))} placeholder="https://..." />
              </div>
            </CardContent>
          </Card>
          <Button onClick={handleSaveSEO} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
          </Button>
        </TabsContent>

        <TabsContent value="pages" className="mt-4">
          <PagesSEO />
        </TabsContent>

        <TabsContent value="blogs" className="mt-4">
          <BlogsSEO />
        </TabsContent>

        <TabsContent value="schema" className="mt-4 space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-display tracking-wider text-lg">JSON-LD STRUCTURED DATA</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This JSON-LD block is injected into every page as structured data for search engines.
              </p>
              <Textarea
                value={schemaText}
                onChange={(e) => setSchemaText(e.target.value)}
                rows={15}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>
          <Button onClick={handleSaveSEO} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Schema"}
          </Button>
        </TabsContent>

        <TabsContent value="analytics" className="mt-4 space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-display tracking-wider text-lg">ANALYTICS & TRACKING</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Google Analytics ID</Label>
                <Input value={seo.analyticsId} onChange={(e) => setSeo((p) => ({ ...p, analyticsId: e.target.value }))} placeholder="G-XXXXXXXXXX" />
              </div>
              <div className="space-y-2">
                <Label>Google Tag Manager ID</Label>
                <Input value={seo.tagManagerId} onChange={(e) => setSeo((p) => ({ ...p, tagManagerId: e.target.value }))} placeholder="GTM-XXXXXXX" />
              </div>
            </CardContent>
          </Card>
          <Button onClick={handleSaveSEO} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Analytics"}
          </Button>
        </TabsContent>

        <TabsContent value="robots" className="mt-4 space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-display tracking-wider text-lg">ROBOTS.TXT</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Note: For a client-side app, this is stored for reference. Actual robots.txt must be served from the public folder.
              </p>
              <Textarea
                value={seo.robotsTxt}
                onChange={(e) => setSeo((p) => ({ ...p, robotsTxt: e.target.value }))}
                rows={10}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>
          <Button onClick={handleSaveSEO} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Robots"}
          </Button>
        </TabsContent>

        <TabsContent value="redirects" className="mt-4 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Manage URL redirects (client-side).</p>
            <Button onClick={() => openRedirectDialog()}>
              <Plus className="mr-2 h-4 w-4" /> Add Redirect
            </Button>
          </div>
          <DataTable
            columns={redirectColumns}
            data={redirects}
            searchKey="fromPath"
            searchPlaceholder="Search redirects..."
            loading={redirectsLoading}
            actions={(item) => (
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openRedirectDialog(item)}>
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => removeRedirect(item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            )}
          />
        </TabsContent>

        <TabsContent value="apikeys" className="mt-4">
          <APIKeysSettings />
        </TabsContent>
      </Tabs>

      {/* Redirect Dialog */}
      <Dialog open={redirectDialog} onOpenChange={setRedirectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              {editingRedirect ? "EDIT REDIRECT" : "ADD REDIRECT"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>From Path</Label>
              <Input value={redirectForm.fromPath} onChange={(e) => setRedirectForm((p) => ({ ...p, fromPath: e.target.value }))} placeholder="/old-page" />
            </div>
            <div className="space-y-2">
              <Label>To Path</Label>
              <Input value={redirectForm.toPath} onChange={(e) => setRedirectForm((p) => ({ ...p, toPath: e.target.value }))} placeholder="/new-page" />
            </div>
            <div className="space-y-2">
              <Label>Redirect Type</Label>
              <Select value={String(redirectForm.type)} onValueChange={(v) => setRedirectForm((p) => ({ ...p, type: Number(v) as 301 | 302 }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="301">301 (Permanent)</SelectItem>
                  <SelectItem value="302">302 (Temporary)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRedirectDialog(false)}>Cancel</Button>
            <Button onClick={handleSaveRedirect}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SEOAdmin;
