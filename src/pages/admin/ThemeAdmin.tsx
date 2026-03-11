import { useEffect, useState } from "react";
import { getDocument, setDocument } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save, RotateCcw } from "lucide-react";

export interface ThemeSettings {
  mode: "dark" | "light";
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
}

// Default dark gym theme (matches index.css)
export const defaultDarkTheme: ThemeSettings = {
  mode: "dark",
  primary: "#f5a623",
  secondary: "#232a36",
  accent: "#dc3545",
  background: "#0d1117",
  foreground: "#f2f2f2",
  card: "#151b26",
  cardForeground: "#f2f2f2",
  muted: "#1c2230",
  mutedForeground: "#7c8599",
  border: "#242d3a",
};

export const defaultLightTheme: ThemeSettings = {
  mode: "light",
  primary: "#d4911e",
  secondary: "#f0f0f0",
  accent: "#dc3545",
  background: "#ffffff",
  foreground: "#1a1a1a",
  card: "#f8f8f8",
  cardForeground: "#1a1a1a",
  muted: "#f0f0f0",
  mutedForeground: "#6b7280",
  border: "#e5e7eb",
};

function hexToHSL(hex: string): string {
  hex = hex.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export { hexToHSL };

const colorFields: { key: keyof Omit<ThemeSettings, "mode">; label: string }[] = [
  { key: "primary", label: "Primary (Gold/Brand)" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent (Red/CTA)" },
  { key: "background", label: "Background" },
  { key: "foreground", label: "Text Color" },
  { key: "card", label: "Card Background" },
  { key: "cardForeground", label: "Card Text" },
  { key: "muted", label: "Muted Background" },
  { key: "mutedForeground", label: "Muted Text" },
  { key: "border", label: "Border Color" },
];

const ThemeAdmin = () => {
  const [theme, setTheme] = useState<ThemeSettings>(defaultDarkTheme);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    getDocument<ThemeSettings>("settings", "theme").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setTheme({ ...defaultDarkTheme, ...rest });
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDocument("settings", "theme", theme);
      toast({ title: "Saved", description: "Theme settings updated. Public site will reflect changes on next load." });
    } catch {
      toast({ title: "Error", description: "Failed to save theme.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setTheme(theme.mode === "dark" ? defaultDarkTheme : defaultLightTheme);
    toast({ title: "Reset", description: "Theme reset to defaults. Save to apply." });
  };

  const handleModeSwitch = (isDark: boolean) => {
    const mode = isDark ? "dark" : "light";
    const defaults = isDark ? defaultDarkTheme : defaultLightTheme;
    setTheme({ ...defaults, mode });
  };

  const updateColor = (key: keyof ThemeSettings, value: string) => {
    setTheme((prev) => ({ ...prev, [key]: value }));
  };

  // Live preview CSS
  const previewStyle: React.CSSProperties = {
    backgroundColor: theme.background,
    color: theme.foreground,
    border: `1px solid ${theme.border}`,
  };

  return (
    <div>
      <h1 className="font-display text-3xl tracking-wider">THEME SETTINGS</h1>
      <p className="mt-1 text-muted-foreground">Customize the public website's color theme.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Controls */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display tracking-wider text-lg flex items-center justify-between">
                COLOR MODE
                <div className="flex items-center gap-2">
                  <span className="text-sm font-normal text-muted-foreground">Light</span>
                  <Switch checked={theme.mode === "dark"} onCheckedChange={(c) => handleModeSwitch(c)} />
                  <span className="text-sm font-normal text-muted-foreground">Dark</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {colorFields.map(({ key, label }) => (
                  <div key={key} className="space-y-1.5">
                    <Label className="text-xs">{label}</Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={theme[key] as string}
                        onChange={(e) => updateColor(key, e.target.value)}
                        className="h-10 w-12 cursor-pointer rounded border border-input bg-transparent p-0.5"
                      />
                      <Input
                        value={theme[key] as string}
                        onChange={(e) => updateColor(key, e.target.value)}
                        className="font-mono text-xs uppercase"
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Theme"}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" /> Reset to Defaults
            </Button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-4">
          <h3 className="font-display tracking-wider text-sm">LIVE PREVIEW</h3>
          <div className="rounded-xl overflow-hidden" style={previewStyle}>
            <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.border}` }}>
              <span className="font-bold text-sm" style={{ color: theme.foreground }}>IRON<span style={{ color: theme.primary }}>GYM</span></span>
              <div className="flex gap-2 text-xs" style={{ color: theme.mutedForeground }}>
                <span>Home</span>
                <span>About</span>
                <span>Contact</span>
              </div>
            </div>
            <div className="p-6 space-y-3">
              <h4 className="font-bold text-lg" style={{ color: theme.foreground }}>
                Welcome to <span style={{ color: theme.primary }}>IronGym</span>
              </h4>
              <p className="text-xs" style={{ color: theme.mutedForeground }}>
                Premium fitness center offering world-class training and coaching.
              </p>
              <div className="flex gap-2">
                <span className="px-3 py-1.5 rounded text-xs font-semibold" style={{ backgroundColor: theme.primary, color: theme.background }}>
                  Join Now
                </span>
                <span className="px-3 py-1.5 rounded text-xs font-semibold" style={{ backgroundColor: theme.accent, color: "#fff" }}>
                  Learn More
                </span>
              </div>
              <div className="rounded-lg p-3 mt-2" style={{ backgroundColor: theme.card, border: `1px solid ${theme.border}` }}>
                <p className="text-xs font-semibold" style={{ color: theme.cardForeground }}>Card Component</p>
                <p className="text-xs mt-1" style={{ color: theme.mutedForeground }}>This is how cards will look.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeAdmin;
