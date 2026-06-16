import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Search, Cloud } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { HealthIndicator } from "./HealthIndicator";
import { ThemeToggle } from "./ThemeToggle";
import { RegionMenu } from "./RegionMenu";
import { CommandPalette } from "./CommandPalette";

export function TopBar() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-11 items-center gap-2 border-b border-black/20 bg-topbar px-2.5 text-white shadow-sm">
      <button
        onClick={toggleSidebar}
        aria-label="Toggle navigation"
        className="flex h-8 w-8 items-center justify-center rounded text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Menu className="h-4 w-4" />
      </button>

      <Link to="/" className="group flex items-center gap-2 pr-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-duotone-grad shadow-glowPrimary transition-transform duration-200 group-hover:scale-105">
          <Cloud className="h-4 w-4 text-[#1a1206]" strokeWidth={2.5} />
        </span>
        <span className="font-display text-[16px] font-bold tracking-tight">
          CloudNest{" "}
          <span className="font-medium text-white/55">Console</span>
        </span>
      </Link>

      <div className="flex flex-1 justify-center px-2">
        <button
          onClick={() => setPaletteOpen(true)}
          className="flex h-8 w-full max-w-md items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-[13px] text-white/55 transition-colors hover:border-white/20 hover:bg-white/10"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search services &amp; resources…</span>
          <kbd className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/70 sm:inline">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-0.5">
        <HealthIndicator />
        <RegionMenu />
        <ThemeToggle />
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}
