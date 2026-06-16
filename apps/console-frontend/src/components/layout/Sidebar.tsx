import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronDown, LayoutDashboard } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { servicesByCategory, CATEGORY_ORDER } from "@/registry";
import { serviceIcon, categoryIcon } from "@/theme/icons";
import { useHealth, isServiceAvailable } from "@/hooks/useHealth";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const grouped = useMemo(() => servicesByCategory(), []);
  const { data: health } = useHealth();
  const [openCats, setOpenCats] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CATEGORY_ORDER.map((c) => [c, true])),
  );

  return (
    <nav
      className={cn(
        "glass fixed bottom-0 left-0 top-11 z-30 flex flex-col border-r border-border transition-[width] duration-200 ease-out",
        collapsed ? "w-12" : "w-64",
      )}
    >
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn(
              "mx-2 mb-2 mt-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors",
              isActive
                ? "bg-primary/10 font-semibold text-text"
                : "text-textSecondary hover:bg-surface3 hover:text-text",
            )
          }
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        {CATEGORY_ORDER.map((cat) => {
          const services = grouped[cat];
          if (!services || services.length === 0) return null;
          const CatIcon = categoryIcon(cat);
          const isOpen = openCats[cat];

          if (collapsed) {
            return (
              <div key={cat} className="px-1">
                {services.map((svc) => {
                  const Icon = serviceIcon(svc.id);
                  const available = isServiceAvailable(health?.services?.[svc.id]);
                  return (
                    <Tooltip key={svc.id} content={svc.name} side="right">
                      <NavLink
                        to={`/services/${svc.id}`}
                        className={({ isActive }) =>
                          cn(
                            "relative my-0.5 flex h-9 items-center justify-center rounded-lg transition-colors",
                            isActive
                              ? "bg-primary/10 text-primary"
                              : "text-textSecondary hover:bg-surface3 hover:text-text",
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1.5 h-6 w-[3px] rounded-r bg-gradient-to-b from-primary to-accent" />
                            )}
                            <Icon className="h-4 w-4" />
                            {available && (
                              <span className="absolute right-1 top-1.5">
                                <StatusDot tone="success" />
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    </Tooltip>
                  );
                })}
              </div>
            );
          }

          return (
            <div key={cat} className="mb-1">
              <button
                onClick={() =>
                  setOpenCats((s) => ({ ...s, [cat]: !s[cat] }))
                }
                className="flex w-full items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-textMuted hover:text-text"
              >
                <CatIcon className="h-3.5 w-3.5" />
                <span className="flex-1 text-left">{cat}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    !isOpen && "-rotate-90",
                  )}
                />
              </button>
              {isOpen && (
                <div>
                  {services.map((svc) => {
                    const Icon = serviceIcon(svc.id);
                    const available = isServiceAvailable(
                      health?.services?.[svc.id],
                    );
                    return (
                      <NavLink
                        key={svc.id}
                        to={`/services/${svc.id}`}
                        className={({ isActive }) =>
                          cn(
                            "relative mx-1.5 flex items-center gap-2.5 rounded-lg py-1.5 pl-[18px] pr-3 text-[13px] transition-colors",
                            isActive
                              ? "bg-primary/10 font-semibold text-text"
                              : "text-textSecondary hover:bg-surface3 hover:text-text",
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1 h-6 w-[3px] rounded-r bg-gradient-to-b from-primary to-accent" />
                            )}
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="flex-1 truncate">{svc.name}</span>
                            <StatusDot
                              tone={available ? "success" : "neutral"}
                              className={available ? "" : "opacity-30"}
                            />
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
