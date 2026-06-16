import { Outlet, useLocation } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/cn";

export default function App() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <TopBar />
      <Sidebar />
      <main
        className={cn(
          "pt-11 transition-[padding] duration-200 ease-out",
          collapsed ? "pl-12" : "pl-64",
        )}
      >
        <div className="glass sticky top-11 z-20 border-b border-border px-6 py-2.5">
          <Breadcrumbs />
        </div>
        <div
          key={location.pathname}
          className="mx-auto max-w-[1440px] animate-fade-up px-6 py-6"
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}
