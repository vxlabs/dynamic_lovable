import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  Navigation,
  FolderKanban,
  Search,
  Settings,
  Share2,
  FolderOpen,
  LogOut,
  Dumbbell,
  Palette,
  Home,
  Users,
  ClipboardList,
  Inbox,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const contentItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Homepage", url: "/admin/homepage", icon: Home },
  { title: "Pages", url: "/admin/pages", icon: FileText },
  { title: "Blogs", url: "/admin/blogs", icon: PenSquare },
  { title: "Navigation", url: "/admin/navigation", icon: Navigation },
  { title: "Portfolio", url: "/admin/portfolio", icon: FolderKanban },
  { title: "Forms", url: "/admin/forms", icon: ClipboardList },
];

const AdminSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { signOut } = useAuth();
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    const q = query(collection(db, "formSubmissions"), where("status", "==", "new"));
    const unsub = onSnapshot(q, (snap) => setNewCount(snap.size), console.error);
    return unsub;
  }, []);

  const isActive = (path: string) =>
    path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(path);

  const manageItems = [
    { title: "Users", url: "/admin/users", icon: Users },
    { title: "Submissions", url: "/admin/submissions", icon: Inbox, badge: newCount },
    { title: "SEO", url: "/admin/seo", icon: Search },
    { title: "Theme", url: "/admin/theme", icon: Palette },
    { title: "Settings", url: "/admin/settings", icon: Settings },
    { title: "Social Links", url: "/admin/social-links", icon: Share2 },
    { title: "Files", url: "/admin/files", icon: FolderOpen },
  ];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-6 w-6 shrink-0 text-primary" />
          {!collapsed && (
            <span className="font-display text-lg tracking-wider text-foreground">
              Vx<span className="text-primary"> Dash</span>
            </span>
          )}
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Content</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {contentItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} end={item.url === "/admin"}>
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {manageItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url}>
                      <item.icon className="h-4 w-4" />
                      {!collapsed && (
                        <span className="flex items-center gap-2">
                          {item.title}
                          {"badge" in item && item.badge > 0 && (
                            <Badge className="h-5 min-w-5 justify-center rounded-full bg-destructive px-1.5 text-[10px] text-destructive-foreground">
                              {item.badge}
                            </Badge>
                          )}
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          className="w-full justify-start text-muted-foreground hover:text-destructive"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
