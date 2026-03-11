import { useState } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Pencil, Trash2, GripVertical, Copy } from "lucide-react";
import type { FormDefinition, FormField, FormFieldType } from "@/types";

type FormData = Omit<FormDefinition, "id" | "createdAt">;

const fieldTypes: { value: FormFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Text Area" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
];

const newField = (): FormField => ({
  id: crypto.randomUUID(),
  label: "",
  type: "text",
  placeholder: "",
  required: false,
  options: [],
  width: "full",
});

const emptyForm: FormData = {
  name: "",
  description: "",
  fields: [],
  submitButtonText: "Submit",
  successMessage: "Thank you! Your submission has been received.",
  status: "active",
};

const FormsAdmin = () => {
  const { data, loading, add, update, remove } = useFirestoreCollection<FormDefinition>("forms", orderBy("createdAt"));
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);

  const openNew = () => {
    setEditId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (item: FormDefinition & { id: string }) => {
    setEditId(item.id);
    setForm({
      name: item.name,
      description: item.description || "",
      fields: item.fields || [],
      submitButtonText: item.submitButtonText || "Submit",
      successMessage: item.successMessage || "Thank you!",
      status: item.status || "active",
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (editId) await update(editId, form);
    else await add(form);
    setOpen(false);
  };

  const addField = () => {
    setForm((prev) => ({ ...prev, fields: [...prev.fields, newField()] }));
  };

  const updateField = (index: number, updates: Partial<FormField>) => {
    setForm((prev) => {
      const fields = [...prev.fields];
      fields[index] = { ...fields[index], ...updates };
      return { ...prev, fields };
    });
  };

  const removeField = (index: number) => {
    setForm((prev) => ({ ...prev, fields: prev.fields.filter((_, i) => i !== index) }));
  };

  const duplicateField = (index: number) => {
    setForm((prev) => {
      const fields = [...prev.fields];
      const dup = { ...fields[index], id: crypto.randomUUID(), label: fields[index].label + " (copy)" };
      fields.splice(index + 1, 0, dup);
      return { ...prev, fields };
    });
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= form.fields.length) return;
    setForm((prev) => {
      const fields = [...prev.fields];
      [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
      return { ...prev, fields };
    });
  };

  const columns: Column<FormDefinition & { id: string }>[] = [
    { key: "name", header: "Form Name", sortable: true },
    {
      key: "fields",
      header: "Fields",
      render: (item) => <span className="text-muted-foreground">{(item.fields || []).length} field(s)</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <Badge variant={item.status === "active" ? "default" : "secondary"}>
          {item.status}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">FORMS</h1>
          <p className="mt-1 text-muted-foreground">Build and manage dynamic forms.</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> New Form
        </Button>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="name"
          searchPlaceholder="Search forms..."
          loading={loading}
          actions={(item) => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(item.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )}
        />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">
              {editId ? "EDIT FORM" : "NEW FORM"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Form Settings */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Form Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contact Form" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex items-center gap-2 pt-2">
                  <Switch
                    checked={form.status === "active"}
                    onCheckedChange={(v) => setForm({ ...form, status: v ? "active" : "inactive" })}
                  />
                  <span className="text-sm">{form.status === "active" ? "Active" : "Inactive"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Form description (optional)" rows={2} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Submit Button Text</Label>
                <Input value={form.submitButtonText} onChange={(e) => setForm({ ...form, submitButtonText: e.target.value })} placeholder="Submit" />
              </div>
              <div className="space-y-2">
                <Label>Success Message</Label>
                <Input value={form.successMessage} onChange={(e) => setForm({ ...form, successMessage: e.target.value })} placeholder="Thank you!" />
              </div>
            </div>

            {/* Fields Builder */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base font-semibold">Form Fields</Label>
                <Button size="sm" variant="outline" onClick={addField}>
                  <Plus className="mr-1 h-3 w-3" /> Add Field
                </Button>
              </div>

              {form.fields.length === 0 && (
                <div className="rounded-[2px] border border-dashed border-border p-8 text-center text-muted-foreground">
                  No fields yet. Click "Add Field" to start building your form.
                </div>
              )}

              <div className="space-y-3">
                {form.fields.map((field, i) => (
                  <div key={field.id} className="rounded-[2px] border border-border bg-card p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col gap-1 pt-2">
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                          disabled={i === 0}
                          onClick={() => moveField(i, -1)}
                        >
                          ▲
                        </button>
                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                          disabled={i === form.fields.length - 1}
                          onClick={() => moveField(i, 1)}
                        >
                          ▼
                        </button>
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Label</Label>
                            <Input
                              value={field.label}
                              onChange={(e) => updateField(i, { label: e.target.value })}
                              placeholder="Field label"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Type</Label>
                            <Select value={field.type} onValueChange={(v) => updateField(i, { type: v as FormFieldType })}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {fieldTypes.map((ft) => (
                                  <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Width</Label>
                            <Select value={field.width} onValueChange={(v) => updateField(i, { width: v as "full" | "half" })}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="full">Full Width</SelectItem>
                                <SelectItem value="half">Half Width</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Placeholder</Label>
                            <Input
                              value={field.placeholder}
                              onChange={(e) => updateField(i, { placeholder: e.target.value })}
                              placeholder="Placeholder text"
                            />
                          </div>
                          <div className="flex items-end gap-4 pb-1">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={field.required}
                                onCheckedChange={(v) => updateField(i, { required: v })}
                              />
                              <Label className="text-xs">Required</Label>
                            </div>
                          </div>
                        </div>

                        {field.type === "select" && (
                          <div className="space-y-1">
                            <Label className="text-xs">Options (one per line)</Label>
                            <Textarea
                              value={(field.options || []).join("\n")}
                              onChange={(e) => updateField(i, { options: e.target.value.split("\n") })}
                              placeholder={"Option 1\nOption 2\nOption 3"}
                              rows={3}
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => duplicateField(i)}>
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeField(i)}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || form.fields.length === 0}>Save Form</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FormsAdmin;
