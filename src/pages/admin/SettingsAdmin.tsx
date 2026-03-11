import { useEffect, useState } from "react";
import { getDocument, setDocument, getCollection, orderBy } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, Image } from "lucide-react";
import ImageManager from "@/components/admin/ImageManager";
import type { BusinessSettings, FormDefinition } from "@/types";

interface ScriptInjection {
  headerScripts: string;
  bodyStartScripts: string;
  bodyEndScripts: string;
}

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const defaultSettings: BusinessSettings = {
  name: "IronGym",
  address: "",
  phone: "",
  email: "",
  hours: Object.fromEntries(days.map((d) => [d, { open: "06:00", close: "22:00", closed: false }])),
  logo: "",
  favicon: "",
  mapEmbed: "",
  geoCoordinates: { lat: 0, lng: 0 },
};

const defaultScripts: ScriptInjection = {
  headerScripts: "",
  bodyStartScripts: "",
  bodyEndScripts: "",
};

const SettingsAdmin = () => {
  const [form, setForm] = useState<BusinessSettings>(defaultSettings);
  const [scripts, setScripts] = useState<ScriptInjection>(defaultScripts);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoPicker, setLogoPicker] = useState(false);
  const [faviconPicker, setFaviconPicker] = useState(false);
  const [contactFormId, setContactFormId] = useState<string>("");
  const [forms, setForms] = useState<(FormDefinition & { id: string })[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const [bDoc, sDoc, fDocs, cfDoc] = await Promise.all([
          getDocument<BusinessSettings>("business_settings", "main"),
          getDocument<ScriptInjection>("settings", "scripts"),
          getCollection<FormDefinition>("forms", orderBy("createdAt")),
          getDocument<{ contactFormId: string }>("settings", "contact"),
        ]);
        if (bDoc) setForm(bDoc);
        if (sDoc) {
          const { id, ...rest } = sDoc;
          setScripts({ ...defaultScripts, ...rest });
        }
        setForms(fDocs.filter((f) => f.status === "active"));
        if (cfDoc) setContactFormId((cfDoc as any).contactFormId || "");
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        setDocument("business_settings", "main", form),
        setDocument("settings", "scripts", scripts),
        setDocument("settings", "contact", { contactFormId }),
      ]);
      toast({ title: "Success", description: "Settings saved." });
    } catch (err) {
      console.error("Save error:", err);
      toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateHours = (day: string, field: string, value: string | boolean) => {
    setForm({
      ...form,
      hours: {
        ...form.hours,
        [day]: { ...form.hours[day], [field]: value },
      },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">SETTINGS</h1>
          <p className="mt-1 text-muted-foreground">Business information & branding.</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Business Info */}
        <Card>
          <CardHeader><CardTitle className="font-display tracking-wider text-lg">BUSINESS INFO</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@irongym.com" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Branding */}
        <Card>
          <CardHeader><CardTitle className="font-display tracking-wider text-lg">BRANDING</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Logo</Label>
              <div className="flex gap-2">
                <Input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} placeholder="https://..." className="flex-1" />
                <Button variant="outline" size="icon" onClick={() => setLogoPicker(true)} title="Browse images">
                  <Image className="h-4 w-4" />
                </Button>
              </div>
              {form.logo && <img src={form.logo} alt="Logo preview" className="h-10 rounded border border-border object-contain" />}
            </div>
            <div className="space-y-2">
              <Label>Favicon</Label>
              <div className="flex gap-2">
                <Input value={form.favicon} onChange={(e) => setForm({ ...form, favicon: e.target.value })} placeholder="https://..." className="flex-1" />
                <Button variant="outline" size="icon" onClick={() => setFaviconPicker(true)} title="Browse images">
                  <Image className="h-4 w-4" />
                </Button>
              </div>
              {form.favicon && <img src={form.favicon} alt="Favicon preview" className="h-8 rounded border border-border object-contain" />}
            </div>
            <div className="space-y-2">
              <Label>Google Maps Embed URL</Label>
              <Textarea value={form.mapEmbed} onChange={(e) => setForm({ ...form, mapEmbed: e.target.value })} rows={2} placeholder="<iframe src=..." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Latitude</Label>
                <Input type="number" step="any" value={form.geoCoordinates.lat} onChange={(e) => setForm({ ...form, geoCoordinates: { ...form.geoCoordinates, lat: Number(e.target.value) } })} />
              </div>
              <div className="space-y-2">
                <Label>Longitude</Label>
                <Input type="number" step="any" value={form.geoCoordinates.lng} onChange={(e) => setForm({ ...form, geoCoordinates: { ...form.geoCoordinates, lng: Number(e.target.value) } })} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Hours */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="font-display tracking-wider text-lg">BUSINESS HOURS</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {days.map((day) => (
                <div key={day} className="flex items-center gap-4">
                  <span className="w-24 font-medium capitalize">{day}</span>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={!form.hours[day]?.closed}
                      onChange={(e) => updateHours(day, "closed", !e.target.checked)}
                      className="rounded"
                    />
                    Open
                  </label>
                  {!form.hours[day]?.closed && (
                    <>
                      <Input
                        type="time"
                        value={form.hours[day]?.open || "06:00"}
                        onChange={(e) => updateHours(day, "open", e.target.value)}
                        className="w-32"
                      />
                      <span className="text-muted-foreground">to</span>
                      <Input
                        type="time"
                        value={form.hours[day]?.close || "22:00"}
                        onChange={(e) => updateHours(day, "close", e.target.value)}
                        className="w-32"
                      />
                    </>
                  )}
                  {form.hours[day]?.closed && (
                    <span className="text-sm text-muted-foreground">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        {/* Contact Form Assignment */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display tracking-wider text-lg">CONTACT PAGE FORM</CardTitle>
            <p className="text-sm text-muted-foreground">Choose which form appears on the public Contact page.</p>
          </CardHeader>
          <CardContent>
            <Select value={contactFormId || "none"} onValueChange={(v) => setContactFormId(v === "none" ? "" : v)}>
              <SelectTrigger className="w-full max-w-sm"><SelectValue placeholder="Select a form" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No form</SelectItem>
                {forms.map((f) => (
                  <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
        {/* Script Injection */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display tracking-wider text-lg">SCRIPT INJECTION</CardTitle>
            <p className="text-sm text-muted-foreground">Paste third-party scripts (analytics, chat widgets, pixels, etc.)</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Header Scripts <span className="text-xs text-muted-foreground">(inside &lt;head&gt;)</span></Label>
              <Textarea
                value={scripts.headerScripts}
                onChange={(e) => setScripts({ ...scripts, headerScripts: e.target.value })}
                rows={4}
                className="font-mono text-sm"
                placeholder="<!-- Google Analytics, Meta Pixel, etc. -->"
              />
            </div>
            <div className="space-y-2">
              <Label>Body Start Scripts <span className="text-xs text-muted-foreground">(after &lt;body&gt;)</span></Label>
              <Textarea
                value={scripts.bodyStartScripts}
                onChange={(e) => setScripts({ ...scripts, bodyStartScripts: e.target.value })}
                rows={4}
                className="font-mono text-sm"
                placeholder="<!-- Google Tag Manager noscript, etc. -->"
              />
            </div>
            <div className="space-y-2">
              <Label>Body End Scripts <span className="text-xs text-muted-foreground">(before &lt;/body&gt;)</span></Label>
              <Textarea
                value={scripts.bodyEndScripts}
                onChange={(e) => setScripts({ ...scripts, bodyEndScripts: e.target.value })}
                rows={4}
                className="font-mono text-sm"
                placeholder="<!-- Chat widgets, Drift, Intercom, etc. -->"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <ImageManager
        open={logoPicker}
        onClose={() => setLogoPicker(false)}
        onSelect={(url) => setForm({ ...form, logo: url })}
      />
      <ImageManager
        open={faviconPicker}
        onClose={() => setFaviconPicker(false)}
        onSelect={(url) => setForm({ ...form, favicon: url })}
      />
    </div>
  );
};

export default SettingsAdmin;
