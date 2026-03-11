import { useState, useEffect } from "react";
import SEOHead from "@/components/SEOHead";
import DynamicForm from "@/components/public/DynamicForm";
import { getDocument } from "@/lib/firestore";
import { Mail, Phone, MapPin } from "lucide-react";
import type { BusinessSettings } from "@/types";

const Contact = () => {
  const [contactFormId, setContactFormId] = useState<string | null>(null);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [settingsDoc, contactDoc] = await Promise.all([
          getDocument<BusinessSettings>("business_settings", "main"),
          getDocument<{ contactFormId: string }>("settings", "contact"),
        ]);
        if (settingsDoc) setSettings(settingsDoc);
        if (contactDoc && (contactDoc as any).contactFormId) {
          setContactFormId((contactDoc as any).contactFormId);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="pt-20">
      <SEOHead title="Contact Us" description="Get in touch. Ask about memberships, classes, or personal training." />

      {/* Header */}
      <section className="container py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Get in touch</p>
        <h1 className="mt-4 text-4xl font-light md:text-6xl">
          Let's <span className="font-accent">connect</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          Have questions about memberships, classes, or personal training? Drop us a message.
        </p>
      </section>

      <section className="container pb-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-5">
          {/* Contact Info */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-[2px] border border-border bg-card p-6 space-y-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.15em]">Contact Info</h2>
              {[
                { icon: Mail, label: "Email", value: settings?.email || "info@irongym.com" },
                { icon: Phone, label: "Phone", value: settings?.phone || "+1 (555) 123-4567" },
                { icon: MapPin, label: "Address", value: settings?.address || "123 Iron Street, Fitness City" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
                    <p className="text-sm font-medium text-foreground">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {settings?.hours && (
              <div className="rounded-[2px] border border-border bg-card p-6 space-y-4">
                <h2 className="text-sm font-semibold uppercase tracking-[0.15em]">Hours</h2>
                <div className="space-y-2 text-sm">
                  {Object.entries(settings.hours).map(([day, info]) => (
                    <div key={day} className="flex justify-between">
                      <span className="text-muted-foreground capitalize">{day}</span>
                      <span className="font-medium text-foreground">
                        {info.closed ? "Closed" : `${info.open} – ${info.close}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dynamic Form */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="animate-pulse h-64 rounded-[2px] bg-muted" />
            ) : contactFormId ? (
              <DynamicForm formId={contactFormId} />
            ) : (
              <div className="rounded-[2px] border border-border bg-card p-12 text-center">
                <p className="text-muted-foreground">No contact form has been created yet. Please create one in the admin Forms section.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;