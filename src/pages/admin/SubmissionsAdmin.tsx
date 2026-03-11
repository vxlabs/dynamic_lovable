import { useState, useEffect } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { getCollection, orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, Star, Trash2 } from "lucide-react";
import type { FormSubmission, FormDefinition } from "@/types";

const statusColors: Record<string, string> = {
  new: "bg-primary text-primary-foreground",
  read: "bg-secondary text-secondary-foreground",
  archived: "bg-muted text-muted-foreground",
};

const SubmissionsAdmin = () => {
  const { data, loading, update, remove } = useFirestoreCollection<FormSubmission>("formSubmissions", orderBy("createdAt"));
  const [forms, setForms] = useState<(FormDefinition & { id: string })[]>([]);
  const [filterFormId, setFilterFormId] = useState<string>("all");
  const [selected, setSelected] = useState<(FormSubmission & { id: string }) | null>(null);

  useEffect(() => {
    getCollection<FormDefinition>("forms", orderBy("createdAt"))
      .then(setForms)
      .catch(console.error);
  }, []);

  const handleView = (item: FormSubmission & { id: string }) => {
    setSelected(item);
    if (item.status === "new") {
      update(item.id, { status: "read" });
    }
  };

  const toggleStar = async (item: FormSubmission & { id: string }) => {
    await update(item.id, { starred: !item.starred });
  };

  const filtered = filterFormId === "all" ? data : data.filter((d) => d.formId === filterFormId);

  const columns: Column<FormSubmission & { id: string }>[] = [
    {
      key: "starred",
      header: "★",
      render: (item) => (
        <button onClick={(e) => { e.stopPropagation(); toggleStar(item); }}>
          <Star className={`h-4 w-4 ${item.starred ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      ),
    },
    { key: "formName", header: "Form", sortable: true },
    {
      key: "data",
      header: "Summary",
      render: (item) => {
        const vals = Object.values(item.data || {}).filter(Boolean);
        return <span className="text-muted-foreground text-sm truncate max-w-[200px] block">{vals.slice(0, 2).join(" · ")}</span>;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <Badge className={statusColors[item.status] || ""}>
          {item.status}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">SUBMISSIONS</h1>
          <p className="mt-1 text-muted-foreground">
            View form submissions.
            <Badge variant="default" className="ml-2">
              {data.filter((d) => d.status === "new").length} new
            </Badge>
          </p>
        </div>
        <Select value={filterFormId} onValueChange={setFilterFormId}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Filter by form" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Forms</SelectItem>
            {forms.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={filtered}
          searchKey="formName"
          searchPlaceholder="Search submissions..."
          loading={loading}
          onRowClick={handleView}
          actions={(item) => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => handleView(item)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(item.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )}
        />
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">SUBMISSION DETAILS</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selected.formName}</Badge>
                <Badge className={statusColors[selected.status] || ""}>{selected.status}</Badge>
              </div>

              <div className="space-y-3 rounded-[2px] border border-border p-4">
                {Object.entries(selected.data || {}).map(([key, value]) => (
                  <div key={key}>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{key}</span>
                    <p className="text-sm font-medium">{String(value) || "—"}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Select
                  value={selected.status}
                  onValueChange={(v) => {
                    update(selected.id, { status: v as FormSubmission["status"] });
                    setSelected({ ...selected, status: v as FormSubmission["status"] });
                  }}
                >
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubmissionsAdmin;
