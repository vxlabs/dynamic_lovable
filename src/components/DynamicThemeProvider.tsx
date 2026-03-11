import { useEffect, useState } from "react";
import { getDocument } from "@/lib/firestore";
import { hexToHSL, type ThemeSettings } from "@/pages/admin/ThemeAdmin";

/**
 * Fetches theme settings from Firestore and applies them as CSS variables
 * to the document root, overriding the defaults in index.css.
 * Only used on public pages.
 */
const DynamicThemeProvider = () => {
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    getDocument<ThemeSettings>("settings", "theme")
      .then((doc) => {
        if (!doc) return;
        const { id, ...theme } = doc;
        const root = document.documentElement;

        const vars: Record<string, string> = {
          "--background": hexToHSL(theme.background),
          "--foreground": hexToHSL(theme.foreground),
          "--card": hexToHSL(theme.card),
          "--card-foreground": hexToHSL(theme.cardForeground),
          "--popover": hexToHSL(theme.card),
          "--popover-foreground": hexToHSL(theme.cardForeground),
          "--primary": hexToHSL(theme.primary),
          "--primary-foreground": hexToHSL(theme.background),
          "--secondary": hexToHSL(theme.secondary),
          "--secondary-foreground": hexToHSL(theme.foreground),
          "--muted": hexToHSL(theme.muted),
          "--muted-foreground": hexToHSL(theme.mutedForeground),
          "--accent": hexToHSL(theme.accent),
          "--accent-foreground": hexToHSL(theme.foreground),
          "--border": hexToHSL(theme.border),
          "--input": hexToHSL(theme.border),
          "--ring": hexToHSL(theme.primary),
          "--gym-gold": hexToHSL(theme.primary),
          "--gym-red": hexToHSL(theme.accent),
          "--gym-dark": hexToHSL(theme.background),
          "--gym-surface": hexToHSL(theme.card),
        };

        Object.entries(vars).forEach(([prop, value]) => {
          root.style.setProperty(prop, value);
        });

        setApplied(true);
      })
      .catch(console.error);

    // Cleanup: remove inline styles when unmounting (navigating to admin)
    return () => {
      const root = document.documentElement;
      [
        "--background", "--foreground", "--card", "--card-foreground",
        "--popover", "--popover-foreground", "--primary", "--primary-foreground",
        "--secondary", "--secondary-foreground", "--muted", "--muted-foreground",
        "--accent", "--accent-foreground", "--border", "--input", "--ring",
        "--gym-gold", "--gym-red", "--gym-dark", "--gym-surface",
      ].forEach((prop) => root.style.removeProperty(prop));
    };
  }, []);

  return null;
};

export default DynamicThemeProvider;
