import { useState, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { useFirestoreCollection } from "@/hooks/useFirestoreCollection";
import { addDocument, deleteDocument, orderBy } from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, Trash2, Copy, ExternalLink, Image, FileText as FileIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { FileRecord } from "@/types";

const FilesAdmin = () => {
  const { data, loading, refresh } = useFirestoreCollection<FileRecord>("files", orderBy("uploadedAt"));
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setProgress(0);

    for (const file of Array.from(files)) {
      const storageRef = ref(storage, `uploads/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(storageRef, file);

      await new Promise<void>((resolve, reject) => {
        task.on(
          "state_changed",
          (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
          (err) => { console.error(err); reject(err); },
          async () => {
            const url = await getDownloadURL(task.snapshot.ref);
            await addDocument("files", {
              name: file.name,
              url,
              size: file.size,
              type: file.type,
              folder: "uploads",
            });
            resolve();
          }
        );
      });
    }

    setUploading(false);
    setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
    await refresh();
    toast({ title: "Success", description: "File(s) uploaded." });
  };

  const handleDelete = async (item: FileRecord & { id: string }) => {
    try {
      // Delete from storage
      const storageRef = ref(storage, `uploads/${item.name}`);
      try { await deleteObject(storageRef); } catch { /* file may not exist in storage */ }
      // Delete from Firestore
      await deleteDocument("files", item.id);
      await refresh();
      toast({ title: "Deleted", description: "File removed." });
    } catch (err) {
      console.error("Delete error:", err);
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "Copied", description: "URL copied to clipboard." });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  const columns: Column<FileRecord & { id: string }>[] = [
    {
      key: "name",
      header: "File",
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-2">
          {item.type?.startsWith("image/") ? (
            <Image className="h-4 w-4 text-primary" />
          ) : (
            <FileIcon className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="truncate max-w-xs">{item.name}</span>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (item) => <Badge variant="outline" className="text-xs">{item.type || "unknown"}</Badge>,
    },
    {
      key: "size",
      header: "Size",
      render: (item) => <span className="text-muted-foreground">{formatSize(item.size || 0)}</span>,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">FILE MANAGER</h1>
          <p className="mt-1 text-muted-foreground">Upload and manage files.</p>
        </div>
        <div>
          <input ref={fileRef} type="file" multiple className="hidden" onChange={handleUpload} />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload className="mr-2 h-4 w-4" /> {uploading ? "Uploading..." : "Upload Files"}
          </Button>
        </div>
      </div>

      {uploading && (
        <div className="mt-4">
          <Progress value={progress} className="h-2" />
          <p className="mt-1 text-sm text-muted-foreground">{progress}% uploaded</p>
        </div>
      )}

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={data}
          searchKey="name"
          searchPlaceholder="Search files..."
          loading={loading}
          actions={(item) => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => copyUrl(item.url)} title="Copy URL">
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" asChild title="Open">
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(item)} title="Delete">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default FilesAdmin;
