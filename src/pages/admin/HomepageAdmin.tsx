import { useEffect, useState } from "react";
import { getDocument, setDocument } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save, Plus, Trash2 } from "lucide-react";
import type { HomepageContent } from "@/types";

const defaultContent: HomepageContent = {
  hero: {
    badgeText: "Trusted by Elite Athletes",
    headlineLine1: "The discipline that pushes",
    headlineLine2: "beyond your physical limits",
    subheadline:
      "A complete platform for performance tracking, structured nutrition, and elite training programs — designed for those who refuse to settle.",
    backgroundImage: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    primaryButtonText: "Start Your Training",
    primaryButtonLink: "/contact",
    secondaryButtonText: "Explore Programs",
    secondaryButtonLink: "/classes",
  },
  stats: [
    { value: "50+", label: "Equipment" },
    { value: "2000+", label: "Members" },
    { value: "30+", label: "Classes/Week" },
    { value: "15+", label: "Trainers" },
  ],
  cta: {
    headline: "READY TO",
    highlightWord: "TRANSFORM",
    description: "Start your fitness journey today. First week free for all new members.",
    buttonText: "GET STARTED",
    buttonLink: "/contact",
  },
  blogSection: {
    enabled: true,
    count: 3,
    heading: "LATEST ARTICLES",
    subheading: "Tips, news, and insights from our team.",
  },
  classesSection: {
    enabled: true,
    count: 6,
    heading: "OUR PROGRAMS",
    subheading: "Explore our wide range of training programs.",
  },
};

const HomepageAdmin = () => {
  const [content, setContent] = useState<HomepageContent>(defaultContent);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    getDocument<HomepageContent>("settings", "homepage").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setContent({ ...defaultContent, ...rest });
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDocument("settings", "homepage", content);
      toast({ title: "Saved", description: "Homepage content updated." });
    } catch {
      toast({ title: "Error", description: "Failed to save.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateHero = (key: keyof HomepageContent["hero"], value: string) => {
    setContent((prev) => ({ ...prev, hero: { ...prev.hero, [key]: value } }));
  };

  const updateCta = (key: keyof HomepageContent["cta"], value: string) => {
    setContent((prev) => ({ ...prev, cta: { ...prev.cta, [key]: value } }));
  };

  const updateStat = (index: number, key: "value" | "label", value: string) => {
    setContent((prev) => {
      const stats = [...prev.stats];
      stats[index] = { ...stats[index], [key]: value };
      return { ...prev, stats };
    });
  };

  const addStat = () => {
    setContent((prev) => ({ ...prev, stats: [...prev.stats, { value: "0", label: "Label" }] }));
  };

  const removeStat = (index: number) => {
    setContent((prev) => ({ ...prev, stats: prev.stats.filter((_, i) => i !== index) }));
  };

  const updateBlogSection = (key: string, value: string | boolean | number) => {
    setContent((prev) => ({ ...prev, blogSection: { ...prev.blogSection, [key]: value } }));
  };

  const updateClassesSection = (key: string, value: string | boolean | number) => {
    setContent((prev) => ({ ...prev, classesSection: { ...prev.classesSection, [key]: value } }));
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-wide" style={{ fontFamily: "'Barlow', sans-serif" }}>
            Homepage
          </h1>
          <p className="mt-1 text-muted-foreground">Manage the public homepage content.</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="mt-6 space-y-6">
        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-wide">Hero Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Badge Text</Label>
                <Input value={content.hero.badgeText} onChange={(e) => updateHero("badgeText", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Background Image URL</Label>
                <Input value={content.hero.backgroundImage} onChange={(e) => updateHero("backgroundImage", e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider">Headline Line 1 (Barlow)</Label>
              <Input value={content.hero.headlineLine1} onChange={(e) => updateHero("headlineLine1", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider">Headline Line 2 (Serif Italic)</Label>
              <Input value={content.hero.headlineLine2} onChange={(e) => updateHero("headlineLine2", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider">Sub-headline</Label>
              <Textarea value={content.hero.subheadline} onChange={(e) => updateHero("subheadline", e.target.value)} rows={3} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Primary Button Text</Label>
                <Input value={content.hero.primaryButtonText} onChange={(e) => updateHero("primaryButtonText", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Primary Button Link</Label>
                <Input value={content.hero.primaryButtonLink} onChange={(e) => updateHero("primaryButtonLink", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Secondary Button Text</Label>
                <Input value={content.hero.secondaryButtonText} onChange={(e) => updateHero("secondaryButtonText", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Secondary Button Link</Label>
                <Input value={content.hero.secondaryButtonLink} onChange={(e) => updateHero("secondaryButtonLink", e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-wide flex items-center justify-between">
              Stats Section
              <Button size="sm" variant="outline" onClick={addStat}>
                <Plus className="mr-1 h-3 w-3" /> Add Stat
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {content.stats.map((stat, i) => (
                <div key={i} className="flex items-end gap-2">
                  <div className="flex-1 space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider">Value</Label>
                    <Input value={stat.value} onChange={(e) => updateStat(i, "value", e.target.value)} />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider">Label</Label>
                    <Input value={stat.label} onChange={(e) => updateStat(i, "label", e.target.value)} />
                  </div>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => removeStat(i)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Blog Section Config */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-wide flex items-center justify-between">
              Blog Section
              <Switch
                checked={content.blogSection?.enabled ?? true}
                onCheckedChange={(val) => updateBlogSection("enabled", val)}
              />
            </CardTitle>
          </CardHeader>
          {content.blogSection?.enabled !== false && (
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider">Heading</Label>
                  <Input value={content.blogSection?.heading ?? "LATEST ARTICLES"} onChange={(e) => updateBlogSection("heading", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider">Number of Posts</Label>
                  <Input type="number" min={1} max={12} value={content.blogSection?.count ?? 3} onChange={(e) => updateBlogSection("count", parseInt(e.target.value) || 3)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Subheading</Label>
                <Input value={content.blogSection?.subheading ?? ""} onChange={(e) => updateBlogSection("subheading", e.target.value)} />
              </div>
            </CardContent>
          )}
        </Card>

        {/* Classes Section Config */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-wide flex items-center justify-between">
              Classes Section
              <Switch
                checked={content.classesSection?.enabled ?? true}
                onCheckedChange={(val) => updateClassesSection("enabled", val)}
              />
            </CardTitle>
          </CardHeader>
          {content.classesSection?.enabled !== false && (
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider">Heading</Label>
                  <Input value={content.classesSection?.heading ?? "OUR PROGRAMS"} onChange={(e) => updateClassesSection("heading", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider">Number of Classes</Label>
                  <Input type="number" min={1} max={12} value={content.classesSection?.count ?? 6} onChange={(e) => updateClassesSection("count", parseInt(e.target.value) || 6)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Subheading</Label>
                <Input value={content.classesSection?.subheading ?? ""} onChange={(e) => updateClassesSection("subheading", e.target.value)} />
              </div>
            </CardContent>
          )}
        </Card>

        {/* CTA Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-wide">CTA Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Headline</Label>
                <Input value={content.cta.headline} onChange={(e) => updateCta("headline", e.target.value)} placeholder="READY TO" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Highlight Word</Label>
                <Input value={content.cta.highlightWord} onChange={(e) => updateCta("highlightWord", e.target.value)} placeholder="TRANSFORM" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider">Description</Label>
              <Textarea value={content.cta.description} onChange={(e) => updateCta("description", e.target.value)} rows={2} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Button Text</Label>
                <Input value={content.cta.buttonText} onChange={(e) => updateCta("buttonText", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider">Button Link</Label>
                <Input value={content.cta.buttonLink} onChange={(e) => updateCta("buttonLink", e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomepageAdmin;
