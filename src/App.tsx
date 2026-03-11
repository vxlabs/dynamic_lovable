import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import RedirectHandler from "@/components/RedirectHandler";

// Layouts
import PublicLayout from "@/layouts/PublicLayout";
import AdminLayout from "@/layouts/AdminLayout";

// Public pages
import Home from "@/pages/public/Home";
import About from "@/pages/public/About";
import Classes from "@/pages/public/Classes";
import Trainers from "@/pages/public/Trainers";
import BlogList from "@/pages/public/BlogList";
import BlogDetail from "@/pages/public/BlogDetail";
import Contact from "@/pages/public/Contact";
import DynamicPage from "@/pages/public/DynamicPage";

// Admin pages
import Dashboard from "@/pages/admin/Dashboard";
import PagesAdmin from "@/pages/admin/PagesAdmin";
import BlogsAdmin from "@/pages/admin/BlogsAdmin";
import NavigationAdmin from "@/pages/admin/NavigationAdmin";
import PortfolioAdmin from "@/pages/admin/PortfolioAdmin";
// EnquiriesAdmin removed — replaced by dynamic Forms + Submissions
import SEOAdmin from "@/pages/admin/SEOAdmin";
import SettingsAdmin from "@/pages/admin/SettingsAdmin";
import SocialLinksAdmin from "@/pages/admin/SocialLinksAdmin";
import FilesAdmin from "@/pages/admin/FilesAdmin";
import ThemeAdmin from "@/pages/admin/ThemeAdmin";
import UsersAdmin from "@/pages/admin/UsersAdmin";
import HomepageAdmin from "@/pages/admin/HomepageAdmin";
import FormsAdmin from "@/pages/admin/FormsAdmin";
import SubmissionsAdmin from "@/pages/admin/SubmissionsAdmin";

// Auth
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <RedirectHandler />
            <Routes>
              {/* Public routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/classes" element={<Classes />} />
                <Route path="/trainers" element={<Trainers />} />
                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Auth */}
              <Route path="/login" element={<Login />} />

              {/* Admin routes (protected) */}
              <Route
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/admin" element={<Dashboard />} />
                <Route path="/admin/homepage" element={<HomepageAdmin />} />
                <Route path="/admin/pages" element={<PagesAdmin />} />
                <Route path="/admin/blogs" element={<BlogsAdmin />} />
                <Route path="/admin/navigation" element={<NavigationAdmin />} />
                <Route path="/admin/portfolio" element={<PortfolioAdmin />} />
                {/* Enquiries route removed — use Submissions */}
                <Route path="/admin/seo" element={<SEOAdmin />} />
                <Route path="/admin/settings" element={<SettingsAdmin />} />
                <Route path="/admin/social-links" element={<SocialLinksAdmin />} />
                <Route path="/admin/files" element={<FilesAdmin />} />
                <Route path="/admin/theme" element={<ThemeAdmin />} />
                <Route path="/admin/users" element={<UsersAdmin />} />
                <Route path="/admin/forms" element={<FormsAdmin />} />
                <Route path="/admin/submissions" element={<SubmissionsAdmin />} />
              </Route>

              {/* Dynamic CMS pages (must be last before catch-all) */}
              <Route element={<PublicLayout />}>
                <Route path="/:slug" element={<DynamicPage />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
