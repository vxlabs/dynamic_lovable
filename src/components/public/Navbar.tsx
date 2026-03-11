import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCollection, getDocument, orderBy } from "@/lib/firestore";
import type { NavigationItem, BusinessSettings } from "@/types";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const [navLinks, setNavLinks] = useState<{ label: string; path: string }[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === "/";

  useEffect(() => {
    getCollection<NavigationItem>("navigation_items", orderBy("order"))
      .then((items) => {
        const headerItems = items.filter((i) => i.position === "header" && !i.parentId);
        setNavLinks(headerItems.map((i) => ({ label: i.label, path: i.url })));
      })
      .catch(console.error);

    getDocument<BusinessSettings>("business_settings", "main").then((doc) => {
      if (doc) {
        setSettings(doc);
        if (doc.favicon) {
          let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
          if (!link) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
          }
          link.href = doc.favicon;
        }
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!isHome) { setScrolled(true); return; }
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const brandName = settings?.name;
  const logoUrl = settings?.logo;

  // Transparent on home when not scrolled
  const isTransparent = isHome && !scrolled;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? "bg-transparent border-b border-transparent"
          : "bg-background/95 backdrop-blur border-b border-border supports-[backdrop-filter]:bg-background/80"
      }`}
    >
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          {logoUrl ? (
            <img src={logoUrl} alt={brandName || "Logo"} className="h-8 w-auto object-contain" />
          ) : (
            <>
              <Dumbbell className={`h-7 w-7 ${isTransparent ? "text-white" : "text-primary"}`} />
              <span className={`font-display text-xl tracking-wider ${isTransparent ? "text-white" : "text-foreground"}`}>
                {brandName || <>IRON<span className={isTransparent ? "text-white" : "text-primary"}>GYM</span></>}
              </span>
            </>
          )}
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-2 font-display text-sm tracking-wider rounded transition-colors ${
                isTransparent
                  ? `text-white hover:bg-white/10 ${location.pathname === link.path ? "bg-white/10" : ""}`
                  : `hover:text-primary ${location.pathname === link.path ? "text-primary" : "text-muted-foreground"}`
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Button asChild className={`ml-4 font-display tracking-wider rounded-[2px] ${
            isTransparent ? "bg-[#f8f8f8] text-[#171717] hover:bg-white" : ""
          }`}>
            <Link to="/contact">JOIN NOW</Link>
          </Button>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? (
            <X className={`h-6 w-6 ${isTransparent ? "text-white" : ""}`} />
          ) : (
            <Menu className={`h-6 w-6 ${isTransparent ? "text-white" : ""}`} />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="container flex flex-col gap-2 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setOpen(false)}
                className={`px-3 py-2 font-display text-sm tracking-wider transition-colors hover:text-primary ${
                  location.pathname === link.path ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Button asChild className="mt-2 font-display tracking-wider">
              <Link to="/contact" onClick={() => setOpen(false)}>JOIN NOW</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
