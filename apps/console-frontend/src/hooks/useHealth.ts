import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface HealthResponse {
  ok: boolean;
  edition?: string;
  endpoint?: string;
  services?: Record<string, string>;
}

export function useHealth() {
  return useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: () => api.get<HealthResponse>("/health"),
    refetchInterval: 10_000,
    staleTime: 5_000,
  });
}

export function isServiceAvailable(status?: string): boolean {
  if (!status) return false;
  return status === "available" || status === "running";
}
