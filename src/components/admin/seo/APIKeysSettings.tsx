import { useEffect, useState } from "react";
import { getDocument, setDocument } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Save, Eye, EyeOff } from "lucide-react";

interface APIKeys {
  geminiApiKey: string;
}

const defaultKeys: APIKeys = { geminiApiKey: "" };

const APIKeysSettings = () => {
  const [keys, setKeys] = useState<APIKeys>(defaultKeys);
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    getDocument<APIKeys>("settings", "apikeys").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setKeys({ ...defaultKeys, ...rest });
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDocument("settings", "apikeys", keys);
      toast({ title: "Saved", description: "API keys updated." });
    } catch {
      toast({ title: "Error", description: "Failed to save API keys.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display tracking-wider text-lg">GOOGLE GEMINI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Add your Gemini API key to enable AI-powered SEO suggestions for pages and blogs. 
            Get your key from{" "}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline text-primary">
              Google AI Studio
            </a>.
          </p>
          <div className="space-y-2">
            <Label>Gemini API Key</Label>
            <div className="flex gap-2">
              <Input
                type={showKey ? "text" : "password"}
                value={keys.geminiApiKey}
                onChange={(e) => setKeys((p) => ({ ...p, geminiApiKey: e.target.value }))}
                placeholder="AIza..."
                className="font-mono"
              />
              <Button variant="outline" size="icon" onClick={() => setShowKey(!showKey)}>
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Button onClick={handleSave} disabled={saving}>
        <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save API Keys"}
      </Button>
    </div>
  );
};

export default APIKeysSettings;
