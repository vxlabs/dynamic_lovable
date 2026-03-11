import { useState, useEffect } from "react";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  getCollection,
  setDocument,
  deleteDocument,
  orderBy,
} from "@/lib/firestore";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, Pencil, Trash2, KeyRound, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserRecord {
  id: string;
  email: string;
  displayName: string;
  role: "admin" | "user";
  createdAt: any;
}

const UsersAdmin = () => {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState({ email: "", password: "", displayName: "", role: "user" as "admin" | "user" });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const records = await getCollection<UserRecord>("users", orderBy("createdAt"));
      setUsers(records);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async () => {
    if (!form.email || !form.password || form.password.length < 6) {
      toast({ title: "Validation", description: "Email and password (min 6 chars) are required.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      // Use a secondary Firebase app so admin stays logged in
      const secondaryApp = initializeApp(auth.app.options, "secondary");
      const secondaryAuth = getAuth(secondaryApp);

      const cred = await createUserWithEmailAndPassword(secondaryAuth, form.email, form.password);
      const uid = cred.user.uid;

      // Sign out from secondary and delete the temp app
      await secondaryAuth.signOut();
      await deleteApp(secondaryApp);

      // Store user metadata
      await setDocument("users", uid, {
        email: form.email,
        displayName: form.displayName,
        role: form.role,
      });

      // Store role
      await setDocument("user_roles", uid, {
        userId: uid,
        role: form.role,
      });

      toast({ title: "User created", description: `${form.email} has been created.` });
      setCreateOpen(false);
      setForm({ email: "", password: "", displayName: "", role: "user" });
      await fetchUsers();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to create user.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!editUser) return;
    setSaving(true);
    try {
      await setDocument("users", editUser.id, {
        email: editUser.email,
        displayName: editUser.displayName,
        role: editUser.role,
      });
      await setDocument("user_roles", editUser.id, {
        userId: editUser.id,
        role: editUser.role,
      });
      toast({ title: "Updated", description: `${editUser.email} role updated.` });
      setEditOpen(false);
      await fetchUsers();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSendPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ title: "Password reset sent", description: `Reset email sent to ${email}.` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to send reset email.", variant: "destructive" });
    }
  };

  const handleDelete = async (user: UserRecord) => {
    if (!confirm(`Remove user record for ${user.email}? Note: This removes the Firestore record. The Firebase Auth account must be deleted from the Firebase Console.`)) return;
    try {
      await deleteDocument("users", user.id);
      await deleteDocument("user_roles", user.id);
      toast({ title: "Removed", description: `${user.email} record removed.` });
      await fetchUsers();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to remove.", variant: "destructive" });
    }
  };

  const openEdit = (user: UserRecord) => {
    setEditUser({ ...user });
    setEditOpen(true);
  };

  const columns: Column<UserRecord>[] = [
    { key: "displayName", header: "Name", sortable: true },
    { key: "email", header: "Email", sortable: true },
    {
      key: "role",
      header: "Role",
      render: (item) => (
        <Badge variant={item.role === "admin" ? "default" : "outline"}>
          {item.role}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wider">USERS</h1>
          <p className="mt-1 text-muted-foreground">Create and manage user accounts.</p>
        </div>
        <Button onClick={() => { setForm({ email: "", password: "", displayName: "", role: "user" }); setCreateOpen(true); }}>
          <UserPlus className="mr-2 h-4 w-4" /> New User
        </Button>
      </div>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={users}
          searchKey="email"
          searchPlaceholder="Search users..."
          loading={loading}
          actions={(item) => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" title="Edit role" onClick={() => openEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" title="Send password reset" onClick={() => handleSendPasswordReset(item.email)}>
                <KeyRound className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" title="Delete" onClick={() => handleDelete(item)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )}
        />
      </div>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">CREATE USER</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@example.com" />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(val) => setForm({ ...form, role: val as "admin" | "user" })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? "Creating..." : "Create User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider">EDIT USER</DialogTitle>
          </DialogHeader>
          {editUser && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Display Name</Label>
                <Input value={editUser.displayName} onChange={(e) => setEditUser({ ...editUser, displayName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={editUser.email} disabled className="opacity-60" />
                <p className="text-xs text-muted-foreground">Email cannot be changed from here.</p>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={editUser.role} onValueChange={(val) => setEditUser({ ...editUser, role: val as "admin" | "user" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateRole} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersAdmin;
