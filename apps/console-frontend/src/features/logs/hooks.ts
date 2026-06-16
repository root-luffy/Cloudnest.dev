import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface LogGroup {
  logGroupName?: string;
  storedBytes?: number;
  retentionInDays?: number;
  creationTime?: number;
  arn?: string;
  [key: string]: unknown;
}

export interface LogEvent {
  timestamp?: number;
  message?: string;
  logStreamName?: string;
}

interface EventsResponse {
  events: LogEvent[];
  nextToken?: string;
}

export function useLogGroups() {
  return useQuery<{ logGroups?: LogGroup[] }>({
    queryKey: ["logs-groups"],
    queryFn: () => api.get<{ logGroups?: LogGroup[] }>("/logs/groups"),
  });
}

export function useLogEvents(
  group: string,
  start: number | undefined,
  options: { enabled: boolean; refetchInterval: number | false },
) {
  return useQuery<EventsResponse>({
    queryKey: ["logs-events", group, start],
    queryFn: () =>
      api.get<EventsResponse>("/logs/events", {
        group,
        start: start !== undefined ? String(start) : undefined,
      }),
    enabled: options.enabled && Boolean(group),
    refetchInterval: options.refetchInterval,
    refetchOnWindowFocus: false,
  });
}
