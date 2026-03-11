import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCollection, getDocument, orderBy } from "@/lib/firestore";
import type { SocialLink, NavigationItem, BusinessSettings } from "@/types";

const Footer = () => {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [footerLinks, setFooterLinks] = useState<NavigationItem[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);

  useEffect(() => {
    getCollection<SocialLink>("socialLinks", orderBy("order")).then(setSocialLinks).catch(console.error);
    getCollection<NavigationItem>("navigation_items", orderBy("order"))
      .then((items) => setFooterLinks(items.filter((i) => i.position === "footer")))
      .catch(console.error);
    getDocument<BusinessSettings>("business_settings", "main").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setSettings(rest as BusinessSettings);
      }
    }).catch(console.error);
  }, []);

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container py-16">
        <div className="grid gap-12 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <Link to="/" className="flex items-center gap-2">
              {settings?.logo ? (
                <img src={settings.logo} alt={settings?.name || "Logo"} className="h-8 w-auto object-contain" />
              ) : (
                <span className="text-xl font-semibold tracking-tight text-foreground">
                  {settings?.name || "IronGym"}
                </span>
              )}
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A complete platform for performance tracking, structured nutrition, and elite training programs.
            </p>
            {socialLinks.length > 0 && (
              <div className="flex gap-3 pt-1">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                    title={link.platform}
                  >
                    <span className="text-xs font-medium uppercase">{link.platform.slice(0, 2)}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground">Quick Links</h4>
            <div className="flex flex-col gap-3">
              {["About", "Classes", "Trainers", "Blog", "Contact"].map((item) => (
                <Link
                  key={item}
                  to={`/${item.toLowerCase()}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Footer Nav Links from CMS */}
          {footerLinks.length > 0 && (
            <div>
              <h4 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground">More</h4>
              <div className="flex flex-col gap-3">
                {footerLinks.map((link) => (
                  <Link
                    key={link.id}
                    to={link.url}
                    target={link.target}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Contact */}
          <div>
            <h4 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground">Contact</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              {settings ? (
                <>
                  {settings.address && <p>{settings.address}</p>}
                  {settings.phone && <p>{settings.phone}</p>}
                  {settings.email && <p>{settings.email}</p>}
                </>
              ) : (
                <>
                  <p>123 Fitness Street</p>
                  <p>+1 (555) 123-4567</p>
                  <p>info@irongym.com</p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {settings?.name || "IronGym"}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
