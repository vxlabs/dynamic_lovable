import { useState, useEffect } from "react";
import { getDocument } from "@/lib/firestore";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle } from "lucide-react";
import type { FormDefinition, FormField } from "@/types";

interface DynamicFormProps {
  formId: string;
}

const DynamicForm = ({ formId }: DynamicFormProps) => {
  const [formDef, setFormDef] = useState<FormDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!formId) return;
    getDocument<FormDefinition>("forms", formId)
      .then((doc) => {
        if (doc) setFormDef(doc);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [formId]);

  const validate = (): boolean => {
    if (!formDef) return false;
    const newErrors: Record<string, string> = {};
    formDef.fields.forEach((field) => {
      const val = values[field.id];
      if (field.required) {
        if (field.type === "checkbox" && !val) {
          newErrors[field.id] = `${field.label} is required`;
        } else if (field.type !== "checkbox" && (!val || String(val).trim() === "")) {
          newErrors[field.id] = `${field.label} is required`;
        }
      }
      if (field.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        newErrors[field.id] = "Please enter a valid email";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !formDef) return;

    setSubmitting(true);
    try {
      // Build readable data with field labels
      const readableData: Record<string, any> = {};
      formDef.fields.forEach((field) => {
        readableData[field.label] = values[field.id] ?? "";
      });

      await addDoc(collection(db, "formSubmissions"), {
        formId,
        formName: formDef.name,
        data: readableData,
        status: "new",
        starred: false,
        createdAt: serverTimestamp(),
      });

      setSubmitted(true);
      toast({ title: "Submitted!", description: formDef.successMessage });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to submit. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-32 rounded-[2px] bg-muted" />;
  }

  if (!formDef || formDef.status !== "active") {
    return null;
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2px] border border-border bg-card p-12 text-center">
        <CheckCircle className="h-10 w-10 text-foreground mb-4" />
        <h3 className="text-2xl font-light">{formDef.successMessage}</h3>
        <button
          onClick={() => { setSubmitted(false); setValues({}); }}
          className="mt-6 px-6 py-3 rounded-[2px] bg-foreground text-background text-sm font-medium transition-colors hover:bg-foreground/90"
        >
          Submit Another
        </button>
      </div>
    );
  }

  const renderField = (field: FormField) => {
    const value = values[field.id] ?? "";
    const error = errors[field.id];

    switch (field.type) {
      case "textarea":
        return (
          <div key={field.id} className={field.width === "half" ? "" : "sm:col-span-2"}>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider">
                {field.label} {field.required && "*"}
              </Label>
              <Textarea
                value={value}
                onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                placeholder={field.placeholder}
                rows={4}
                className="rounded-[2px]"
              />
              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>
          </div>
        );

      case "select":
        return (
          <div key={field.id} className={field.width === "half" ? "" : "sm:col-span-2"}>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider">
                {field.label} {field.required && "*"}
              </Label>
              <Select value={value} onValueChange={(v) => setValues({ ...values, [field.id]: v })}>
                <SelectTrigger className="rounded-[2px]"><SelectValue placeholder={field.placeholder || "Select..."} /></SelectTrigger>
                <SelectContent>
                  {(field.options || []).filter(Boolean).map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>
          </div>
        );

      case "checkbox":
        return (
          <div key={field.id} className={field.width === "half" ? "" : "sm:col-span-2"}>
            <div className="flex items-center gap-2 pt-6">
              <Checkbox
                checked={!!value}
                onCheckedChange={(v) => setValues({ ...values, [field.id]: v })}
              />
              <Label className="text-sm">
                {field.label} {field.required && "*"}
              </Label>
            </div>
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
          </div>
        );

      default:
        return (
          <div key={field.id} className={field.width === "half" ? "" : "sm:col-span-2"}>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider">
                {field.label} {field.required && "*"}
              </Label>
              <Input
                type={field.type === "email" ? "email" : field.type === "phone" ? "tel" : field.type === "number" ? "number" : "text"}
                value={value}
                onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                placeholder={field.placeholder}
                className="rounded-[2px]"
              />
              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>
          </div>
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-[2px] border border-border bg-card p-6 space-y-5">
      {formDef.description && (
        <p className="text-sm text-muted-foreground">{formDef.description}</p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {formDef.fields.map(renderField)}
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full px-6 py-3.5 rounded-[2px] bg-foreground text-background text-sm font-medium transition-colors hover:bg-foreground/90 disabled:opacity-50"
      >
        {submitting ? "Submitting..." : formDef.submitButtonText || "Submit"}
      </button>
    </form>
  );
};

export default DynamicForm;
