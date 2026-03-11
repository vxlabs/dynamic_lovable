import { useEffect, useState } from "react";
import { collection, getDocs, getCountFromServer, query, where, orderBy, limit, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getDocument } from "@/lib/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import {
  FileText, PenSquare, MessageSquare, FolderKanban,
  Activity, Users, HardDrive, FormInput,
  CheckCircle2, Circle, Clock, ArrowRight,
  TrendingUp, Star,
} from "lucide-react";
import { format, subDays, startOfDay } from "date-fns";
import type { FormSubmission, BusinessSettings, SEOSettings } from "@/types";

interface StatCard {
  title: string;
  value: number;
  icon: React.ElementType;
  description: string;
  accent?: boolean;
}

interface ActivityItem {
  id: string;
  type: "submission" | "blog" | "page" | "file";
  title: string;
  timestamp: Date;
}

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(45 80% 70%)",
  "hsl(200 80% 50%)",
  "hsl(150 60% 45%)",
];

const Dashboard = () => {
  const [stats, setStats] = useState<StatCard[]>([
    { title: "Pages", value: 0, icon: FileText, description: "Published pages" },
    { title: "Blog Posts", value: 0, icon: PenSquare, description: "Total articles" },
    { title: "New Enquiries", value: 0, icon: MessageSquare, description: "Unread messages", accent: true },
    { title: "Projects", value: 0, icon: FolderKanban, description: "Portfolio items" },
  ]);
  const [loading, setLoading] = useState(true);
  const [recentSubmissions, setRecentSubmissions] = useState<(FormSubmission & { id: string })[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [chartData, setChartData] = useState<{ date: string; submissions: number }[]>([]);
  const [formBreakdown, setFormBreakdown] = useState<{ name: string; count: number }[]>([]);
  const [systemStats, setSystemStats] = useState({ files: 0, activeForms: 0, totalSize: 0 });
  const [setupChecklist, setSetupChecklist] = useState<{ label: string; done: boolean; href: string }[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Stat cards
        const [pagesSnap, blogsSnap, enquiriesSnap, projectsSnap] = await Promise.all([
          getCountFromServer(collection(db, "pages")),
          getCountFromServer(collection(db, "blogs")),
          getCountFromServer(query(collection(db, "enquiries"), where("status", "==", "new"))),
          getCountFromServer(collection(db, "projects")),
        ]);

        setStats([
          { title: "Pages", value: pagesSnap.data().count, icon: FileText, description: "Published pages" },
          { title: "Blog Posts", value: blogsSnap.data().count, icon: PenSquare, description: "Total articles" },
          { title: "New Enquiries", value: enquiriesSnap.data().count, icon: MessageSquare, description: "Unread messages", accent: true },
          { title: "Projects", value: projectsSnap.data().count, icon: FolderKanban, description: "Portfolio items" },
        ]);

        // Recent submissions
        const subQuery = query(collection(db, "formSubmissions"), orderBy("createdAt", "desc"), limit(8));
        const subSnap = await getDocs(subQuery);
        const subs = subSnap.docs.map((d) => ({ id: d.id, ...d.data() } as FormSubmission & { id: string }));
        setRecentSubmissions(subs);

        // Submission analytics — last 30 days
        const thirtyDaysAgo = Timestamp.fromDate(subDays(new Date(), 30));
        const analyticsQuery = query(
          collection(db, "formSubmissions"),
          where("createdAt", ">=", thirtyDaysAgo),
          orderBy("createdAt", "asc")
        );
        const analyticsSnap = await getDocs(analyticsQuery);

        // Build daily chart data
        const dailyMap: Record<string, number> = {};
        const formCountMap: Record<string, number> = {};
        for (let i = 29; i >= 0; i--) {
          const day = format(subDays(new Date(), i), "MMM dd");
          dailyMap[day] = 0;
        }
        analyticsSnap.docs.forEach((d) => {
          const data = d.data();
          const ts = data.createdAt?.toDate?.() || new Date();
          const day = format(ts, "MMM dd");
          if (dailyMap[day] !== undefined) dailyMap[day]++;
          const formName = data.formName || "Unknown";
          formCountMap[formName] = (formCountMap[formName] || 0) + 1;
        });
        setChartData(Object.entries(dailyMap).map(([date, submissions]) => ({ date, submissions })));
        setFormBreakdown(
          Object.entries(formCountMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
        );

        // Activity feed — merge recent items from multiple collections
        const activityItems: ActivityItem[] = [];
        subs.slice(0, 5).forEach((s) => {
          activityItems.push({
            id: s.id,
            type: "submission",
            title: `New submission on "${s.formName}"`,
            timestamp: (s.createdAt as any)?.toDate?.() || ((s.createdAt as any)?.seconds ? new Date((s.createdAt as any).seconds * 1000) : new Date()),
          });
        });

        const recentBlogs = query(collection(db, "blogs"), orderBy("createdAt", "desc"), limit(3));
        const blogSnap = await getDocs(recentBlogs);
        blogSnap.docs.forEach((d) => {
          const data = d.data();
          activityItems.push({
            id: d.id,
            type: "blog",
            title: `Blog "${data.title}" ${data.status === "published" ? "published" : "drafted"}`,
            timestamp: data.createdAt?.toDate?.() || new Date(),
          });
        });

        const recentPages = query(collection(db, "pages"), orderBy("createdAt", "desc"), limit(3));
        const pageSnap = await getDocs(recentPages);
        pageSnap.docs.forEach((d) => {
          const data = d.data();
          activityItems.push({
            id: d.id,
            type: "page",
            title: `Page "${data.title}" ${data.status === "published" ? "published" : "drafted"}`,
            timestamp: data.createdAt?.toDate?.() || new Date(),
          });
        });

        activityItems.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setActivityFeed(activityItems.slice(0, 8));

        // System stats
        const filesSnap = await getDocs(collection(db, "files"));
        let totalSize = 0;
        filesSnap.docs.forEach((d) => {
          totalSize += d.data().size || 0;
        });
        const formsSnap = await getCountFromServer(query(collection(db, "forms"), where("status", "==", "active")));
        setSystemStats({
          files: filesSnap.size,
          activeForms: formsSnap.data().count,
          totalSize,
        });

        // Setup checklist
        const [settingsDoc, seoDoc] = await Promise.all([
          getDocument<BusinessSettings>("settings", "business"),
          getDocument<SEOSettings>("settings", "seo"),
        ]);
        setSetupChecklist([
          { label: "Business name configured", done: !!settingsDoc?.name && settingsDoc.name !== "IronGym", href: "/admin/settings" },
          { label: "Logo uploaded", done: !!settingsDoc?.logo, href: "/admin/settings" },
          { label: "Contact info added", done: !!settingsDoc?.phone || !!settingsDoc?.email, href: "/admin/settings" },
          { label: "SEO settings configured", done: !!seoDoc?.siteTitle, href: "/admin/seo" },
          { label: "At least one page created", done: pagesSnap.data().count > 0, href: "/admin/pages" },
          { label: "Contact form created", done: formsSnap.data().count > 0, href: "/admin/forms" },
        ]);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  const completedSteps = setupChecklist.filter((s) => s.done).length;
  const totalSteps = setupChecklist.length;
  const setupPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const chartConfig: ChartConfig = {
    submissions: { label: "Submissions", color: "hsl(var(--primary))" },
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getTimeDiff = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  const activityIcon = (type: string) => {
    switch (type) {
      case "submission": return <MessageSquare className="h-4 w-4 text-primary" />;
      case "blog": return <PenSquare className="h-4 w-4 text-accent" />;
      case "page": return <FileText className="h-4 w-4 text-muted-foreground" />;
      case "file": return <HardDrive className="h-4 w-4 text-muted-foreground" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl tracking-wider">DASHBOARD</h1>
        <p className="mt-1 text-muted-foreground">Welcome to the admin panel.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className={stat.accent ? "border-primary/30 bg-primary/5" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.accent ? "text-primary" : "text-muted-foreground"}`} />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-9 w-16 animate-pulse rounded bg-muted" />
              ) : (
                <div className="font-display text-3xl">{stat.value}</div>
              )}
              <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Setup Checklist (only show if not 100%) */}
      {!loading && setupPercent < 100 && (
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-lg tracking-wider">GETTING STARTED</CardTitle>
              <span className="text-sm text-muted-foreground">{completedSteps}/{totalSteps} complete</span>
            </div>
            <Progress value={setupPercent} className="mt-2 h-2" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {setupChecklist.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2 rounded-md p-2 text-sm transition-colors hover:bg-muted"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={item.done ? "text-muted-foreground line-through" : ""}>{item.label}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Submissions over time */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-lg tracking-wider">SUBMISSIONS (30 DAYS)</CardTitle>
            <CardDescription>Form submissions trend over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[250px] animate-pulse rounded bg-muted" />
            ) : (
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    interval={4}
                  />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="submissions" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Form breakdown pie */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg tracking-wider">BY FORM</CardTitle>
            <CardDescription>Submission breakdown by form</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[250px] animate-pulse rounded bg-muted" />
            ) : formBreakdown.length === 0 ? (
              <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
                No submissions yet
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-[160px]">
                  <ChartContainer config={chartConfig} className="h-full w-full">
                    <PieChart>
                      <Pie
                        data={formBreakdown}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={65}
                        paddingAngle={2}
                      >
                        {formBreakdown.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ChartContainer>
                </div>
                <div className="space-y-1.5">
                  {formBreakdown.map((f, i) => (
                    <div key={f.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                        />
                        <span className="truncate text-muted-foreground">{f.name}</span>
                      </div>
                      <span className="font-medium">{f.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity + Recent Submissions + System */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-lg tracking-wider">
              <Activity className="h-4 w-4 text-primary" />
              ACTIVITY
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded bg-muted" />
                ))}
              </div>
            ) : activityFeed.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            ) : (
              <div className="space-y-1">
                {activityFeed.map((item) => (
                  <div key={item.id + item.type} className="flex items-start gap-3 rounded-md p-2 transition-colors hover:bg-muted/50">
                    <div className="mt-0.5">{activityIcon(item.type)}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{item.title}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {getTimeDiff(item.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Submissions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display text-lg tracking-wider">RECENT SUBMISSIONS</CardTitle>
            <a href="/admin/submissions" className="flex items-center gap-1 text-xs text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </a>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[200px] animate-pulse rounded bg-muted" />
            ) : recentSubmissions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No submissions yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Form</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSubmissions.slice(0, 6).map((sub) => {
                    const ts = (sub.createdAt as any)?.toDate?.()
                      || ((sub.createdAt as any)?.seconds ? new Date((sub.createdAt as any).seconds * 1000) : new Date());
                    return (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">{sub.formName || "—"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={sub.status === "new" ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {getTimeDiff(ts)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* System Status */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Files</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-muted" />
            ) : (
              <>
                <div className="font-display text-2xl">{systemStats.files}</div>
                <p className="text-xs text-muted-foreground">{formatBytes(systemStats.totalSize)} total</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Forms</CardTitle>
            <FormInput className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-muted" />
            ) : (
              <>
                <div className="font-display text-2xl">{systemStats.activeForms}</div>
                <p className="text-xs text-muted-foreground">Collecting responses</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Submissions (30d)</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-muted" />
            ) : (
              <>
                <div className="font-display text-2xl">
                  {chartData.reduce((sum, d) => sum + d.submissions, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Total form submissions</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-display text-xl tracking-wider">QUICK ACTIONS</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "New Page", href: "/admin/pages", icon: FileText },
            { label: "New Blog Post", href: "/admin/blogs", icon: PenSquare },
            { label: "View Enquiries", href: "/admin/enquiries", icon: MessageSquare },
            { label: "Manage Files", href: "/admin/files", icon: FolderKanban },
          ].map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <action.icon className="h-5 w-5 text-primary" />
              <span className="font-medium">{action.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
