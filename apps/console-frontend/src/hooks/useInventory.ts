import { useQuery } from "@tanstack/react-query";
import { SERVICE_REGISTRY } from "@/registry";
import { api } from "@/lib/apiClient";

export interface InventoryResource {
  serviceId: string;
  serviceName: string;
  type: string;
  id: string;
}

export interface Inventory {
  counts: Record<string, number>;
  resources: InventoryResource[];
}

function extractIds(
  data: Record<string, unknown> | undefined,
  listKey: string,
  idField: string,
): string[] {
  const arr = (data?.[listKey] as unknown[]) ?? [];
  const ids: string[] = [];
  for (const item of arr) {
    if (typeof item === "string") ids.push(item);
    else if (item && typeof item === "object") {
      const v = (item as Record<string, unknown>)[idField];
      if (typeof v === "string") ids.push(v);
    }
  }
  return ids;
}

export function useInventory(enabled = true) {
  return useQuery<Inventory>({
    queryKey: ["inventory"],
    enabled,
    staleTime: 60_000,
    queryFn: async () => {
      const targets = SERVICE_REGISTRY.flatMap((s) => {
        if (s.infoOnly) return [];
        const res = s.resources.find((r) => r.listKey);
        return res
          ? [
              {
                id: s.id,
                name: s.name,
                type: res.type,
                listKey: res.listKey,
                idField: res.idField,
              },
            ]
          : [];
      });

      const counts: Record<string, number> = {};
      const resources: InventoryResource[] = [];
      let idx = 0;
      const worker = async () => {
        while (idx < targets.length) {
          const t = targets[idx++];
          try {
            const data = await api.get<Record<string, unknown>>(
              `/${t.id}/${t.type}`,
            );
            const ids = extractIds(data, t.listKey, t.idField);
            counts[t.id] = ids.length;
            for (const id of ids.slice(0, 25)) {
              resources.push({
                serviceId: t.id,
                serviceName: t.name,
                type: t.type,
                id,
              });
            }
          } catch {
          }
        }
      };
      await Promise.all(Array.from({ length: 8 }, worker));
      return { counts, resources };
    },
  });
}
