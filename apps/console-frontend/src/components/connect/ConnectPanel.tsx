import { useMemo, useState } from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Plug,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { getService } from "@/registry";
import { serviceIcon } from "@/theme/icons";
import { api } from "@/lib/apiClient";
import {
  CONNECTION,
  SNIPPET_TABS,
  buildSnippet,
  type SnippetLang,
} from "@/lib/integration";
import { CodeBlock } from "./CodeBlock";
import { cn } from "@/lib/cn";

function useFirstResource(serviceId: string, open: boolean) {
  const service = getService(serviceId);
  const res = service?.resources.find((r) => r.listKey);
  return useQuery({
    queryKey: ["connect-resource", serviceId, res?.type],
    enabled: open && Boolean(res),
    staleTime: 30_000,
    queryFn: async () => {
      if (!res) return undefined;
      const data = await api.get<Record<string, unknown>>(
        `/${serviceId}/${res.type}`,
      );
      const items = (data?.[res.listKey] as unknown[]) ?? [];
      const first = items[0];
      if (first == null) return undefined;
      if (typeof first === "string") return first;
      const obj = first as Record<string, unknown>;
      const val = obj[res.idField];
      return typeof val === "string" ? val : undefined;
    },
  });
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        } catch {
        }
      }}
      className="group flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface2 px-3 py-2 text-left transition-colors hover:border-borderStrong"
    >
      <span className="text-[11px] font-semibold uppercase tracking-wide text-textMuted">
        {label}
      </span>
      <span className="flex items-center gap-2">
        <code className="font-mono text-[12.5px] text-text">{value}</code>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-success" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-textMuted opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </span>
    </button>
  );
}

export function ConnectPanel({
  serviceId,
  open,
  onOpenChange,
}: {
  serviceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const service = getService(serviceId);
  const [lang, setLang] = useState<SnippetLang>("cli");
  const [test, setTest] = useState<{
    status: "idle" | "loading" | "ok" | "error";
    ms?: number;
    count?: number;
    message?: string;
  }>({ status: "idle" });
  const { data: resource } = useFirstResource(serviceId, open);

  const firstRes = service?.resources.find((r) => r.listKey);

  const runTest = async () => {
    setTest({ status: "loading" });
    const start = performance.now();
    try {
      if (firstRes) {
        const data = await api.get<Record<string, unknown>>(
          `/${serviceId}/${firstRes.type}`,
        );
        const items = (data?.[firstRes.listKey] as unknown[]) ?? [];
        setTest({
          status: "ok",
          ms: Math.round(performance.now() - start),
          count: Array.isArray(items) ? items.length : undefined,
        });
      } else {
        await api.get(`/health`);
        setTest({
          status: "ok",
          ms: Math.round(performance.now() - start),
          message: "LocalStack reachable",
        });
      }
    } catch (e) {
      setTest({
        status: "error",
        message: e instanceof Error ? e.message : "Connection failed",
      });
    }
  };

  const Icon = serviceIcon(serviceId);
  const snippet = useMemo(
    () => buildSnippet(lang, serviceId, resource),
    [lang, serviceId, resource],
  );

  if (!service) return null;

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
        <RadixDialog.Content className="glass-strong fixed inset-y-0 right-0 z-50 flex w-[92vw] max-w-xl flex-col border-l border-border shadow-soft data-[state=open]:animate-fade-in focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-duotone-grad text-[#1a1206] shadow-glowPrimary">
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <RadixDialog.Title className="flex items-center gap-2 font-display text-[18px] font-semibold tracking-tight text-text">
                  Connect to {service.name}
                  {test.status === "ok" && test.ms !== undefined && (
                    <span className="rounded-full bg-success/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-success">
                      {test.ms}ms
                    </span>
                  )}
                </RadixDialog.Title>
                <RadixDialog.Description className="text-[12.5px] text-textMuted">
                  Integrate {service.name} into your app by pointing your AWS
                  SDK here.
                </RadixDialog.Description>
              </div>
            </div>
            <RadixDialog.Close className="rounded-md p-1.5 text-textMuted transition-colors hover:bg-surface3 hover:text-text">
              <X className="h-4 w-4" />
            </RadixDialog.Close>
          </div>

          <div className="min-h-0 flex-1 space-y-5 overflow-auto px-5 py-5">
            <div className="rounded-lg border border-accent/30 bg-accent/[0.06] px-4 py-3 text-[13px] leading-relaxed text-textSecondary">
              <span className="font-semibold text-text">
                It works just like AWS.
              </span>{" "}
              Your existing SDK code stays the same. You only override the{" "}
              <span className="font-semibold text-text">endpoint</span>, region,
              and (dummy) credentials below.
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-textMuted">
                  Connection
                </h3>
                <button
                  onClick={runTest}
                  disabled={test.status === "loading"}
                  className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-[12px] font-semibold text-textSecondary transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-60"
                >
                  {test.status === "loading" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5" />
                  )}
                  Test connection
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <CopyField label="Endpoint" value={CONNECTION.endpoint} />
                <CopyField label="Region" value={CONNECTION.region} />
                <CopyField label="Access key" value={CONNECTION.accessKeyId} />
                <CopyField
                  label="Secret key"
                  value={CONNECTION.secretAccessKey}
                />
              </div>

              {test.status === "ok" && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-success/30 bg-success/[0.08] px-3 py-2 text-[12.5px] text-success">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="text-textSecondary">
                    <span className="font-semibold text-success">Connected</span>{" "}
                    to {service.name}
                    {typeof test.count === "number" &&
                      ` · ${test.count} ${
                        test.count === 1 ? "resource" : "resources"
                      }`}
                    {test.message ? ` · ${test.message}` : ""}
                    {test.ms !== undefined && ` · ${test.ms}ms`}
                  </span>
                </div>
              )}
              {test.status === "error" && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-error/30 bg-error/[0.08] px-3 py-2 text-[12.5px]">
                  <XCircle className="h-4 w-4 shrink-0 text-error" />
                  <span className="text-textSecondary">
                    <span className="font-semibold text-error">Failed</span> ·{" "}
                    {test.message}
                  </span>
                </div>
              )}
            </div>

            {resource && (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface2 px-3 py-2 text-[12.5px] text-textSecondary">
                <Plug className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span>
                  Examples below use a real resource from this account:{" "}
                  <code className="font-mono text-text">{resource}</code>
                </span>
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center gap-1">
                {SNIPPET_TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setLang(t.id)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                      lang === t.id
                        ? "bg-primary/12 text-primary"
                        : "text-textMuted hover:bg-surface3 hover:text-text",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <CodeBlock code={snippet} />
            </div>
          </div>

          <div className="border-t border-border px-5 py-3 text-[12px] text-textMuted">
            Tip: install the wrapper{" "}
            <code className="font-mono text-textSecondary">
              pip install awscli-local
            </code>{" "}
            to use <code className="font-mono text-textSecondary">awslocal</code>{" "}
            instead of the long endpoint flag.
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
