import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as RadixDialog from "@radix-ui/react-dialog";
import { Search, CornerDownLeft } from "lucide-react";
import { SERVICE_REGISTRY } from "@/registry";
import { serviceIcon } from "@/theme/icons";
import { useInventory } from "@/hooks/useInventory";
import { cn } from "@/lib/cn";

interface Entry {
  id: string;
  label: string;
  sub: string;
  to: string;
  keywords: string;
  serviceId: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: inventory } = useInventory(open);

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = [];
    for (const svc of SERVICE_REGISTRY) {
      list.push({
        id: svc.id,
        label: svc.name,
        sub: svc.category,
        to: `/services/${svc.id}`,
        keywords: `${svc.name} ${svc.id} ${svc.category} ${svc.description ?? ""}`.toLowerCase(),
        serviceId: svc.id,
      });
      for (const res of svc.resources) {
        list.push({
          id: `${svc.id}-${res.type}`,
          label: `${svc.name} › ${res.label}`,
          sub: svc.category,
          to: `/services/${svc.id}/${res.type}`,
          keywords: `${svc.name} ${res.label} ${res.type}`.toLowerCase(),
          serviceId: svc.id,
        });
      }
    }
    for (const r of inventory?.resources ?? []) {
      list.push({
        id: `res:${r.serviceId}:${r.type}:${r.id}`,
        label: r.id,
        sub: r.serviceName,
        to: `/services/${r.serviceId}/${r.type}/${encodeURIComponent(r.id)}`,
        keywords: `${r.id} ${r.serviceName} ${r.type}`.toLowerCase(),
        serviceId: r.serviceId,
      });
    }
    return list;
  }, [inventory]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 8);
    return entries.filter((e) => e.keywords.includes(q)).slice(0, 12);
  }, [entries, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    onOpenChange(false);
    navigate(entry.to);
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[60] bg-black/40" />
        <RadixDialog.Content
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(results[active]);
            }
          }}
          className="fixed left-1/2 top-[18%] z-[60] w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-surface shadow-2xl"
        >
          <RadixDialog.Title className="sr-only">
            Search services
          </RadixDialog.Title>
          <div className="flex items-center gap-2 border-b border-divider px-3.5">
            <Search className="h-4 w-4 text-textMuted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services and resources…"
              className="h-12 w-full bg-transparent text-[15px] text-text placeholder:text-textMuted focus:outline-none"
            />
          </div>
          <div className="max-h-[55vh] overflow-auto py-1.5">
            {results.length === 0 ? (
              <div className="px-4 py-8 text-center text-[13px] text-textMuted">
                No matches for “{query}”.
              </div>
            ) : (
              results.map((entry, i) => {
                const Icon = serviceIcon(entry.serviceId);
                return (
                  <button
                    key={entry.id}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(entry)}
                    className={cn(
                      "flex w-full items-center gap-3 px-3.5 py-2 text-left",
                      i === active ? "bg-surface3" : "hover:bg-surface3",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-textSecondary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] text-text">
                        {entry.label}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] uppercase tracking-wide text-textMuted">
                      {entry.sub}
                    </span>
                    {i === active && (
                      <CornerDownLeft className="h-3.5 w-3.5 text-textMuted" />
                    )}
                  </button>
                );
              })
            )}
          </div>
          <div className="flex items-center gap-3 border-t border-divider px-3.5 py-2 text-[11px] text-textMuted">
            <span>↑↓ to navigate</span>
            <span>↵ to open</span>
            <span>esc to close</span>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
