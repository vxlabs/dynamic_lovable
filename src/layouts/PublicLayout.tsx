import { Outlet } from "react-router-dom";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import ScriptInjector from "@/components/ScriptInjector";
import DynamicThemeProvider from "@/components/DynamicThemeProvider";

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <DynamicThemeProvider />
      <ScriptInjector />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
