import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Cloud,
  Server,
  Layers,
  Activity,
  Plug,
  Zap,
  Loader2,
} from "lucide-react";
import { servicesByCategory, CATEGORY_ORDER, SERVICE_REGISTRY } from "@/registry";
import { serviceIcon, categoryIcon } from "@/theme/icons";
import { useHealth, isServiceAvailable } from "@/hooks/useHealth";
import { StatusDot } from "@/components/ui/StatusDot";
import { Input } from "@/components/ui/Input";
import { ConnectPanel } from "@/components/connect/ConnectPanel";
import { useInventory } from "@/hooks/useInventory";
import { api } from "@/lib/apiClient";

interface TestResult {
  status: "ok" | "error";
  ms?: number;
  count?: number;
}

export function DashboardPage() {
  const grouped = useMemo(() => servicesByCategory(), []);
  const { data: health, isError } = useHealth();
  const { data: inventory } = useInventory();
  const [query, setQuery] = useState("");
  const [connectId, setConnectId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [testing, setTesting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const testAll = async () => {
    const targets = SERVICE_REGISTRY.filter(
      (s) => !s.infoOnly && s.resources.some((r) => r.listKey),
    );
    setResults({});
    setProgress({ done: 0, total: targets.length });
    setTesting(true);

    let idx = 0;
    const worker = async () => {
      while (idx < targets.length) {
        const svc = targets[idx++];
        const res = svc.resources.find((r) => r.listKey)!;
        const start = performance.now();
        try {
          const data = await api.get<Record<string, unknown>>(
            `/${svc.id}/${res.type}`,
          );
          const items = (data?.[res.listKey] as unknown[]) ?? [];
          setResults((p) => ({
            ...p,
            [svc.id]: {
              status: "ok",
              ms: Math.round(performance.now() - start),
              count: Array.isArray(items) ? items.length : undefined,
            },
          }));
        } catch {
          setResults((p) => ({ ...p, [svc.id]: { status: "error" } }));
        } finally {
          setProgress((p) => ({ ...p, done: p.done + 1 }));
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(6, targets.length) }, worker),
    );
    setTesting(false);
  };

  const summary = useMemo(() => {
    const vals = Object.values(results);
    if (vals.length === 0) return null;
    const ok = vals.filter((r) => r.status === "ok");
    const fail = vals.length - ok.length;
    const avg = ok.length
      ? Math.round(
          ok.reduce((s, r) => s + (r.ms ?? 0), 0) / ok.length,
        )
      : 0;
    return { ok: ok.length, fail, avg };
  }, [results]);

  const availableCount = useMemo(() => {
    if (!health?.services) return 0;
    return SERVICE_REGISTRY.filter((s) =>
      isServiceAvailable(health.services?.[s.id]),
    ).length;
  }, [health]);

  const q = query.trim().toLowerCase();
  const matches = (name: string, id: string, desc?: string) =>
    !q || `${name} ${id} ${desc ?? ""}`.toLowerCase().includes(q);

  const categoryCount = CATEGORY_ORDER.filter(
    (c) => (grouped[c] ?? []).length > 0,
  ).length;

  return (
    <div>
      <div className="relative mb-7 overflow-hidden rounded-xl border border-white/10 bg-topbar text-white shadow-soft">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_-20%,rgba(255,255,255,0.06),transparent)]" />

        <div className="relative flex flex-wrap items-center justify-between gap-6 px-8 py-9">
          <div className="animate-fade-up">
            <div className="flex items-center gap-2 text-primary">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-duotone-grad">
                <Cloud className="h-3.5 w-3.5 text-[#1a1206]" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">
                CloudNest Console
              </span>
            </div>
            <h1 className="mt-3 font-display text-[34px] font-bold leading-[1.1] tracking-tight">
              Command your <span className="text-duotone">local cloud</span>.
            </h1>
            <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-white/65">
              A unified control room for {SERVICE_REGISTRY.length} AWS services
              running on LocalStack. Press{" "}
              <kbd className="rounded border border-white/20 bg-white/5 px-1.5 py-0.5 font-mono text-[11px]">
                ⌘K
              </kbd>{" "}
              to jump anywhere.
            </p>
          </div>

          <div className="flex gap-3">
            <StatCard
              icon={<Layers className="h-4 w-4" />}
              value={SERVICE_REGISTRY.length}
              label="Services"
              delay="80ms"
            />
            <StatCard
              icon={<Activity className="h-4 w-4" />}
              value={availableCount}
              label="Available"
              delay="160ms"
              dot={
                <StatusDot tone={isError ? "error" : "success"} pulse={!isError} />
              }
            />
            <StatCard
              icon={<Server className="h-4 w-4" />}
              value={categoryCount}
              label="Categories"
              delay="240ms"
            />
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services…"
            className="h-9 rounded-lg pl-9"
          />
        </div>
        <button
          onClick={testAll}
          disabled={testing}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[13px] font-semibold text-textSecondary transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-60"
        >
          {testing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Zap className="h-4 w-4" />
          )}
          {testing
            ? `Testing… ${progress.done}/${progress.total}`
            : "Test all services"}
        </button>
        {summary && !testing && (
          <span className="text-[12.5px] text-textMuted">
            <span className="font-semibold text-success">{summary.ok} ok</span>
            {summary.fail > 0 && (
              <>
                {" · "}
                <span className="font-semibold text-error">
                  {summary.fail} failed
                </span>
              </>
            )}{" "}
            · avg {summary.avg}ms
          </span>
        )}
      </div>

      <div className="space-y-8">
        {CATEGORY_ORDER.map((cat) => {
          const services = (grouped[cat] ?? []).filter((s) =>
            matches(s.name, s.id, s.description),
          );
          if (services.length === 0) return null;
          const CatIcon = categoryIcon(cat);
          return (
            <section key={cat}>
              <div className="mb-3 flex items-center gap-2">
                <CatIcon className="h-4 w-4 text-accent" />
                <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-textMuted">
                  {cat}
                </h2>
                <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {services.map((svc, i) => {
                  const Icon = serviceIcon(svc.id);
                  const available = isServiceAvailable(
                    health?.services?.[svc.id],
                  );
                  const result = results[svc.id];
                  const count = inventory?.counts[svc.id];
                  return (
                    <Link
                      key={svc.id}
                      to={`/services/${svc.id}`}
                      style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                      className="group relative flex animate-fade-up flex-col overflow-hidden rounded-xl border border-border bg-surface p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glowPrimary"
                    >
                      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <div className="flex items-start justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface2 text-textSecondary transition-colors duration-200 group-hover:border-primary/30 group-hover:text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setConnectId(svc.id);
                          }}
                          title={`Connect to ${svc.name}`}
                          className="flex h-7 items-center gap-1 rounded-md border border-border bg-surface px-2 text-[11px] font-semibold text-textMuted opacity-0 transition-all hover:border-accent/50 hover:text-accent focus-visible:opacity-100 group-hover:opacity-100"
                        >
                          <Plug className="h-3.5 w-3.5" /> Connect
                        </button>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="font-display text-[15px] font-semibold text-text transition-colors group-hover:text-primary">
                          {svc.name}
                        </span>
                        {typeof count === "number" && count > 0 && (
                          <span className="rounded-full bg-surface3 px-1.5 py-0.5 text-[10px] font-semibold text-textSecondary">
                            {count}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-textMuted">
                        {svc.description}
                      </p>
                      <span className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-textMuted">
                        {result ? (
                          result.status === "ok" ? (
                            <>
                              <StatusDot tone="success" />
                              <span className="text-success">
                                {result.ms}ms
                              </span>
                              {typeof result.count === "number" && (
                                <span className="text-textMuted">
                                  · {result.count}
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <StatusDot tone="error" />
                              <span className="text-error">Unreachable</span>
                            </>
                          )
                        ) : (
                          <>
                            <StatusDot
                              tone={available ? "success" : "neutral"}
                              pulse={available}
                              className={available ? "" : "opacity-40"}
                            />
                            {available ? "Available" : "Idle"}
                          </>
                        )}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
        {q &&
          SERVICE_REGISTRY.filter((s) => matches(s.name, s.id, s.description))
            .length === 0 && (
            <div className="flex flex-col items-center py-20 text-center text-textMuted">
              <Server className="mb-3 h-8 w-8 text-textDisabled" />
              <p>No services match “{query}”.</p>
            </div>
          )}
      </div>

      <ConnectPanel
        serviceId={connectId ?? ""}
        open={connectId !== null}
        onOpenChange={(o) => {
          if (!o) setConnectId(null);
        }}
      />
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  delay,
  dot,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  delay: string;
  dot?: React.ReactNode;
}) {
  return (
    <div
      style={{ animationDelay: delay }}
      className="min-w-[110px] animate-fade-up rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-sm"
    >
      <div className="flex items-center gap-1.5 text-white/50">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2 font-display text-[30px] font-bold leading-none text-white">
        {dot}
        {value}
      </div>
    </div>
  );
}

export default DashboardPage;
