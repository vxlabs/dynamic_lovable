import { useState, useEffect, useCallback } from "react";
import { getCollection, addDocument, updateDocument, deleteDocument } from "@/lib/firestore";
import { QueryConstraint } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export function useFirestoreCollection<T extends Record<string, any>>(
  collectionName: string,
  ...constraints: QueryConstraint[]
) {
  const [data, setData] = useState<(T & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getCollection<T>(collectionName, ...constraints);
      setData(items);
    } catch (err) {
      console.error(`Error fetching ${collectionName}:`, err);
      toast({ title: "Error", description: `Failed to load ${collectionName}.`, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [collectionName]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (item: Partial<T>) => {
    try {
      await addDocument(collectionName, item as Record<string, any>);
      toast({ title: "Success", description: "Item created successfully." });
      await refresh();
    } catch (err) {
      console.error("Add error:", err);
      toast({ title: "Error", description: "Failed to create item.", variant: "destructive" });
    }
  };

  const update = async (id: string, item: Partial<T>) => {
    try {
      await updateDocument(collectionName, id, item);
      toast({ title: "Success", description: "Item updated successfully." });
      await refresh();
    } catch (err) {
      console.error("Update error:", err);
      toast({ title: "Error", description: "Failed to update item.", variant: "destructive" });
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteDocument(collectionName, id);
      toast({ title: "Success", description: "Item deleted successfully." });
      await refresh();
    } catch (err) {
      console.error("Delete error:", err);
      toast({ title: "Error", description: "Failed to delete item.", variant: "destructive" });
    }
  };

  return { data, loading, refresh, add, update, remove };
}
