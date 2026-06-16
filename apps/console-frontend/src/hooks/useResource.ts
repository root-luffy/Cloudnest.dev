import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";

export function resourceListKey(service: string, resource: string) {
  return ["resource", service, resource] as const;
}

export function useResourceList<T = unknown>(
  service: string,
  resource: string,
  enabled = true,
) {
  return useQuery<T>({
    queryKey: resourceListKey(service, resource),
    queryFn: () => api.get<T>(`/${service}/${resource}`),
    enabled,
  });
}

export function useResourceItem<T = unknown>(
  service: string,
  resource: string,
  id: string | undefined,
) {
  return useQuery<T>({
    queryKey: ["resource", service, resource, "item", id],
    queryFn: () =>
      api.get<T>(`/${service}/${resource}/${encodeURIComponent(id ?? "")}`),
    enabled: Boolean(id),
  });
}

export function useCreateResource(
  service: string,
  resource: string,
  options?: { label?: string; onSuccess?: () => void },
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) =>
      api.post(`/${service}/${resource}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: resourceListKey(service, resource) });
      toast.success(`${options?.label ?? "Resource"} created`);
      options?.onSuccess?.();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to create resource",
      );
    },
  });
}

export function useDeleteResource(
  service: string,
  resource: string,
  options?: { label?: string; onSuccess?: () => void },
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.del(`/${service}/${resource}/${encodeURIComponent(id)}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: resourceListKey(service, resource) });
      toast.success(`${options?.label ?? "Resource"} deleted`);
      options?.onSuccess?.();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete resource",
      );
    },
  });
}
