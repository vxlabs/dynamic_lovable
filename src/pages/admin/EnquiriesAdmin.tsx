import { useState } from "react";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { orderBy } from "@/lib/firestore";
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
import { Eye, Star, Trash2, Mail } from "lucide-react";
import type { Enquiry } from "@/types";

const statusColors: Record<string, string> = {
  new: "bg-primary text-primary-foreground",
  read: "bg-secondary text-secondary-foreground",
  replied: "bg-green-600 text-white",
  archived: "bg-muted text-muted-foreground",
};

const EnquiriesAdmin = () => {
  const { data, loading, update, remove } = useFirestoreCollection<Enquiry>("enquiries", orderBy("createdAt"));
  const [selected, setSelected] = useState<(Enquiry & { id: string }) | null>(null);

  const handleView = (item: Enquiry & { id: string }) => {
    setSelected(item);
    if (item.status === "new") {
      update(item.id, { status: "read" });
    }
  };

  const toggleStar = async (item: Enquiry & { id: string }) => {
    await update(item.id, { starred: !item.starred });
  };

  const columns: Column<Enquiry & { id: string }>[] = [
    {
      key: "starred",
      header: "★",
      render: (item) => (
        <button onClick={(e) => { e.stopPropagation(); toggleStar(item); }}>
          <Star className={`h-4 w-4 ${item.starred ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      ),
    },
    { key: "name", header: "Name", sortable: true },
    { key: "email", header: "Email" },
    {
      key: "type",
      header: "Type",
      render: (item) => <Badge variant="outline">{item.type}</Badge>,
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
    { key: "subject", header: "Subject" },
  ];

  return (
    <div>
      <div>
        <h1 className="font-display text-3xl tracking-wider">ENQUIRIES</h1>
        <p className="mt-1 text-muted-foreground">
          Manage contact & enquiry submissions.
          {" "}
          <Badge variant="default" className="ml-2">
            {data.filter((d) => d.status === "new").length} new
          </Badge>
        </p>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="name"
          searchPlaceholder="Search enquiries..."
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
            <DialogTitle className="font-display tracking-wider">ENQUIRY DETAILS</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Name</span>
                  <p className="font-medium">{selected.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Email</span>
                  <p className="font-medium">{selected.email}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Phone</span>
                  <p className="font-medium">{selected.phone || "—"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Type</span>
                  <p><Badge variant="outline">{selected.type}</Badge></p>
                </div>
              </div>

              <div>
                <span className="text-sm text-muted-foreground">Subject</span>
                <p className="font-medium">{selected.subject}</p>
              </div>

              <div>
                <span className="text-sm text-muted-foreground">Message</span>
                <p className="mt-1 rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">{selected.message}</p>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Select
                  value={selected.status}
                  onValueChange={(v) => {
                    update(selected.id, { status: v as Enquiry["status"] });
                    setSelected({ ...selected, status: v as Enquiry["status"] });
                  }}
                >
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm" asChild>
                  <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}>
                    <Mail className="mr-2 h-4 w-4" /> Reply via Email
                  </a>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EnquiriesAdmin;
