import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  Cpu,
  Play,
  AlertTriangle,
  RefreshCw,
  Save,
  Trash2,
  ScrollText,
  FileJson,
} from "lucide-react";
import { toast } from "sonner";
import {
  useFunctionConfig,
  useFunctionConfiguration,
  useInvokeFunction,
  useUpdateConfig,
  type FunctionConfiguration,
} from "./hooks";
import { EnvVarRows, rowsToMap, mapToRows, type EnvRow } from "./EnvVarRows";
import { useDeleteResource } from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/data/ErrorState";
import { Skeleton } from "@/components/data/Skeleton";
import { JsonViewer } from "@/components/data/JsonViewer";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Label, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";

interface TestEvent {
  name: string;
  payload: string;
}

const DEFAULT_EVENTS: TestEvent[] = [
  { name: "Hello", payload: '{\n  "message": "hello"\n}' },
];

function useTestEvents(fnName: string) {
  const storageKey = `lambda-test-events:${fnName}`;
  const [events, setEvents] = useState<TestEvent[]>(DEFAULT_EVENTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as TestEvent[];
        if (Array.isArray(parsed)) setEvents(parsed);
      } else {
        setEvents(DEFAULT_EVENTS);
      }
    } catch {
      setEvents(DEFAULT_EVENTS);
    }
  }, [storageKey]);

  const persist = (next: TestEvent[]) => {
    setEvents(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
    }
  };

  const save = (name: string, payload: string) => {
    const existing = events.findIndex((e) => e.name === name);
    const next =
      existing >= 0
        ? events.map((e, i) => (i === existing ? { name, payload } : e))
        : [...events, { name, payload }];
    persist(next);
  };

  const remove = (name: string) =>
    persist(events.filter((e) => e.name !== name));

  return { events, save, remove };
}

export function FunctionDetailPage() {
  const { id = "" } = useParams();
  const name = decodeURIComponent(id);
  const navigate = useNavigate();

  const fn = useFunctionConfig(name);
  const cfg = useFunctionConfiguration(name);
  const invoke = useInvokeFunction(name);
  const del = useDeleteResource("lambda", "functions", {
    label: "Function",
    onSuccess: () => navigate("/services/lambda/functions"),
  });

  const config = (fn.data?.Configuration ??
    fn.data ??
    {}) as FunctionConfiguration;
  const state = cfg.data?.State ?? (config.State as string | undefined);

  const logsHref = `/services/logs/log-groups/${encodeURIComponent(
    `/aws/lambda/${name}`,
  )}`;

  return (
    <div>
      <PageHeader
        serviceId="lambda"
        icon={<Cpu className="h-6 w-6 text-textSecondary" />}
        title={name}
        description="Lambda function"
        actions={
          <>
            {state ? (
              <Badge tone={state === "Active" ? "success" : "warning"}>
                {state}
              </Badge>
            ) : null}
            <Link to={logsHref}>
              <Button variant="normal">
                <ScrollText className="h-4 w-4" /> View logs
              </Button>
            </Link>
            <Button
              variant="icon"
              title="Refresh"
              onClick={() => {
                fn.refetch();
                cfg.refetch();
              }}
            >
              <RefreshCw
                className={`h-4 w-4 ${fn.isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <ConfirmDeleteButton
              label="Delete function"
              title="Delete function?"
              description={
                <>
                  Delete <span className="font-mono">{name}</span>?
                </>
              }
              loading={del.isPending}
              onConfirm={() => del.mutate(name)}
            />
          </>
        }
      />

      <Tabs
        items={[
          {
            value: "overview",
            label: "Overview",
            content: (
              <OverviewTab
                fn={fn}
                config={config}
                state={state}
              />
            ),
          },
          {
            value: "invoke",
            label: "Invoke",
            content: <InvokeTab name={name} invoke={invoke} />,
          },
          {
            value: "environment",
            label: "Environment",
            content: <EnvironmentTab name={name} cfg={cfg} />,
          },
        ]}
      />
    </div>
  );
}

function OverviewTab({
  fn,
  config,
  state,
}: {
  fn: ReturnType<typeof useFunctionConfig>;
  config: FunctionConfiguration;
  state: string | undefined;
}) {
  if (fn.isLoading) {
    return (
      <Card className="space-y-2 p-4">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </Card>
    );
  }
  if (fn.isError) {
    return (
      <Card className="p-4">
        <ErrorState error={fn.error} onRetry={() => fn.refetch()} />
      </Card>
    );
  }

  const items: { label: string; value: React.ReactNode }[] = [
    { label: "Runtime", value: config.Runtime ?? "—" },
    { label: "Handler", value: config.Handler ?? "—" },
    {
      label: "Memory",
      value: config.MemorySize ? `${config.MemorySize} MB` : "—",
    },
    {
      label: "Timeout",
      value: config.Timeout ? `${config.Timeout} s` : "—",
    },
    {
      label: "State",
      value: state ? (
        <Badge tone={state === "Active" ? "success" : "warning"}>{state}</Badge>
      ) : (
        "—"
      ),
    },
    { label: "Last modified", value: formatDate(config.LastModified) },
  ];

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {items.map((it) => (
            <div key={it.label}>
              <dt className="text-[11px] uppercase tracking-wide text-textMuted">
                {it.label}
              </dt>
              <dd className="mt-0.5 text-[14px] text-text">{it.value}</dd>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3">
            <dt className="text-[11px] uppercase tracking-wide text-textMuted">
              Role
            </dt>
            <dd className="mt-0.5 break-all font-mono text-[12.5px] text-textSecondary">
              {config.Role ?? "—"}
            </dd>
          </div>
        </dl>
      </Card>
      <div>
        <Label>Full configuration</Label>
        <JsonViewer data={fn.data} />
      </div>
    </div>
  );
}

function InvokeTab({
  name,
  invoke,
}: {
  name: string;
  invoke: ReturnType<typeof useInvokeFunction>;
}) {
  const [payload, setPayload] = useState('{\n  "message": "hello"\n}');
  const [payloadError, setPayloadError] = useState<string | null>(null);
  const { events, save, remove } = useTestEvents(name);
  const [selected, setSelected] = useState("");

  const runInvoke = () => {
    let parsed: unknown;
    try {
      parsed = payload.trim() ? JSON.parse(payload) : {};
    } catch (e) {
      setPayloadError(e instanceof Error ? e.message : "Invalid JSON");
      return;
    }
    setPayloadError(null);
    invoke.mutate(parsed);
  };

  const loadEvent = (eventName: string) => {
    setSelected(eventName);
    const ev = events.find((e) => e.name === eventName);
    if (ev) setPayload(ev.payload);
  };

  const saveEvent = () => {
    const eventName = window.prompt("Save test event as:");
    if (!eventName?.trim()) return;
    save(eventName.trim(), payload);
    setSelected(eventName.trim());
    toast.success("Test event saved");
  };

  const deleteEvent = () => {
    if (!selected) return;
    remove(selected);
    setSelected("");
    toast.success("Test event deleted");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[10rem] flex-1">
            <Label htmlFor="test-event">Saved test events</Label>
            <select
              id="test-event"
              value={selected}
              onChange={(e) => loadEvent(e.target.value)}
              className="h-8 w-full rounded-md border border-borderStrong bg-surface px-2.5 text-[14px] text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              <option value="">Select an event…</option>
              {events.map((e) => (
                <option key={e.name} value={e.name}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <Button variant="normal" size="sm" onClick={saveEvent}>
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
          <Button
            variant="normal"
            size="sm"
            disabled={!selected}
            onClick={deleteEvent}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>

        <div>
          <Label htmlFor="payload">Event payload (JSON)</Label>
          <Textarea
            id="payload"
            rows={12}
            value={payload}
            spellCheck={false}
            onChange={(e) => setPayload(e.target.value)}
          />
          {payloadError && (
            <p className="mt-1 text-[13px] text-error">{payloadError}</p>
          )}
        </div>
        <Button variant="primary" loading={invoke.isPending} onClick={runInvoke}>
          <Play className="h-4 w-4" /> Invoke
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Response</Label>
        {invoke.isError ? (
          <Card className="p-3">
            <p className="text-[13px] text-error">
              {invoke.error instanceof Error
                ? invoke.error.message
                : "Invoke failed"}
            </p>
          </Card>
        ) : invoke.data ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge tone={invoke.data.functionError ? "error" : "success"}>
                Status {invoke.data.statusCode ?? "?"}
              </Badge>
              {invoke.data.functionError && (
                <span className="flex items-center gap-1 text-[12px] text-error">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {invoke.data.functionError}
                </span>
              )}
            </div>
            <JsonViewer data={invoke.data.payload ?? null} maxHeight="18rem" />
            {invoke.data.logs && (
              <div>
                <Label>Log tail</Label>
                <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded border border-border bg-surface2 p-3 font-mono text-[12px] leading-relaxed text-textSecondary">
                  {invoke.data.logs}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <Card className="flex items-center justify-center py-12 text-[13px] text-textMuted">
            Invoke the function to see the response.
          </Card>
        )}
      </div>
    </div>
  );
}

function EnvironmentTab({
  name,
  cfg,
}: {
  name: string;
  cfg: ReturnType<typeof useFunctionConfiguration>;
}) {
  const update = useUpdateConfig(name);
  const [rows, setRows] = useState<EnvRow[]>([]);

  const loadedVars = useMemo(
    () => cfg.data?.Environment?.Variables,
    [cfg.data],
  );

  useEffect(() => {
    setRows(mapToRows(loadedVars));
  }, [loadedVars]);

  if (cfg.isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }
  if (cfg.isError) {
    return <ErrorState error={cfg.error} onRetry={() => cfg.refetch()} />;
  }

  const save = () => {
    update.mutate({ envVars: rowsToMap(rows) });
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-2 text-[13px] text-textMuted">
        <FileJson className="h-4 w-4" />
        Environment variables passed to the function at runtime.
      </div>
      <EnvVarRows rows={rows} onChange={setRows} />
      <Button variant="primary" loading={update.isPending} onClick={save}>
        <Save className="h-4 w-4" /> Save
      </Button>
    </div>
  );
}

export default FunctionDetailPage;
