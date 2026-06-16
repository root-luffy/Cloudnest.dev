import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  ScrollText,
} from "lucide-react";
import { toast } from "sonner";
import { useLogEvents, type LogEvent } from "./hooks";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/data/ErrorState";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

const MAX_LINES = 2000;
const POLL_MS = 2500;

function eventKey(e: LogEvent): string {
  return `${e.timestamp ?? 0}|${e.message ?? ""}|${e.logStreamName ?? ""}`;
}

function formatTime(ts?: number): string {
  if (ts === undefined) return "--:--:--";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function lineTone(message: string): string {
  const m = message.toUpperCase();
  if (m.includes("ERROR")) return "text-error";
  if (m.includes("WARN")) return "text-warning";
  return "text-text";
}

export function LogGroupTailPage() {
  const { id = "" } = useParams();
  const group = id;

  const [live, setLive] = useState(true);
  const [filter, setFilter] = useState("");
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [start, setStart] = useState<number | undefined>(undefined);

  const seenRef = useRef<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const query = useLogEvents(group, start, {
    enabled: live,
    refetchInterval: live ? POLL_MS : false,
  });

  const incoming = query.data?.events;

  useEffect(() => {
    if (!incoming || incoming.length === 0) return;
    const fresh: LogEvent[] = [];
    let maxTs = start ?? 0;
    for (const e of incoming) {
      const key = eventKey(e);
      if (seenRef.current.has(key)) continue;
      seenRef.current.add(key);
      fresh.push(e);
      if (typeof e.timestamp === "number" && e.timestamp > maxTs) {
        maxTs = e.timestamp;
      }
    }
    if (fresh.length === 0) return;
    setEvents((prev) => {
      const next = [...prev, ...fresh];
      return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
    });
    if (maxTs > (start ?? 0)) setStart(maxTs + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  useEffect(() => {
    if (!stickRef.current) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [events]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickRef.current = distance < 40;
  };

  useEffect(() => {
    if (query.isError && query.error) {
      toast.error(
        query.error instanceof Error
          ? query.error.message
          : "Failed to load log events",
      );
    }
  }, [query.isError, query.error]);

  const visible = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return events;
    return events.filter((e) => (e.message ?? "").toLowerCase().includes(f));
  }, [events, filter]);

  const clear = () => {
    setEvents([]);
    seenRef.current.clear();
    stickRef.current = true;
  };

  const refresh = () => {
    setStart(undefined);
    query.refetch();
  };

  return (
    <div>
      <Link
        to="/services/logs/log-groups"
        className="mb-2 inline-flex items-center gap-1 text-[13px] text-link hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Log groups
      </Link>

      <PageHeader
        serviceId="logs"
        icon={<ScrollText className="h-6 w-6 text-textSecondary" />}
        title={group}
        description="Live tail of log events for this group."
        actions={
          <>
            <Badge tone={live ? "success" : "neutral"}>
              {live ? "Live" : "Paused"}
            </Badge>
            <Button
              variant="normal"
              onClick={() => setLive((v) => !v)}
              title={live ? "Pause tailing" : "Resume tailing"}
            >
              {live ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Resume
                </>
              )}
            </Button>
            <Button variant="normal" onClick={clear} title="Clear buffer">
              <Trash2 className="h-4 w-4" /> Clear
            </Button>
            <Button
              variant="icon"
              onClick={refresh}
              title="Refresh"
            >
              <RefreshCw
                className={`h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`}
              />
            </Button>
          </>
        }
      />

      <div className="mb-3 max-w-md">
        <Input
          value={filter}
          placeholder="Filter visible lines…"
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {query.isError && events.length === 0 ? (
        <Card>
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        </Card>
      ) : (
        <Card className="border-border bg-[#0b0e14]">
          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="h-[60vh] overflow-auto p-3 font-mono text-[12.5px] leading-relaxed"
          >
            {visible.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-textMuted">
                <ScrollText className="mb-2 h-7 w-7 text-textDisabled" />
                <p className="text-[13px]">
                  {events.length === 0
                    ? "No log events yet"
                    : "No lines match the filter"}
                </p>
              </div>
            ) : (
              visible.map((e, i) => (
                <div
                  key={`${eventKey(e)}-${i}`}
                  className={cn(
                    "whitespace-pre-wrap break-all",
                    lineTone(e.message ?? ""),
                  )}
                >
                  <span className="select-none text-textMuted">
                    [{formatTime(e.timestamp)}]
                  </span>{" "}
                  {e.message}
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

export default LogGroupTailPage;
