import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface TableDescription {
  Table?: Record<string, unknown>;
  [key: string]: unknown;
}

export function useTableDescription(name: string | undefined) {
  return useQuery<TableDescription>({
    queryKey: ["dynamodb-table", name],
    queryFn: () =>
      api.get<TableDescription>(
        `/dynamodb/tables/${encodeURIComponent(name ?? "")}`,
      ),
    enabled: Boolean(name),
  });
}

export type DynamoItem = Record<string, unknown>;

export interface ScanResult {
  items: DynamoItem[];
  count?: number;
  scannedCount?: number;
  lastEvaluatedKey?: Record<string, unknown> | null;
}

function itemsKey(table: string | undefined) {
  return ["dynamodb-items", table] as const;
}

export function useTableItems(table: string | undefined, limit?: number) {
  return useQuery<ScanResult>({
    queryKey: itemsKey(table),
    queryFn: () =>
      api.get<ScanResult>(
        `/dynamodb/tables/${encodeURIComponent(table ?? "")}/items`,
        limit ? { limit: String(limit) } : undefined,
      ),
    enabled: Boolean(table),
  });
}

export function useCreateItem(table: string | undefined) {
  const qc = useQueryClient();
  return useMutation<DynamoItem, Error, DynamoItem>({
    mutationFn: (item) =>
      api.post<DynamoItem>(
        `/dynamodb/tables/${encodeURIComponent(table ?? "")}/items`,
        item,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: itemsKey(table) });
    },
  });
}

export function useDeleteItem(table: string | undefined) {
  const qc = useQueryClient();
  return useMutation<void, Error, Record<string, unknown>>({
    mutationFn: async (key) => {
      const res = await fetch(
        `/api/dynamodb/tables/${encodeURIComponent(table ?? "")}/items`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ key }),
        },
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with status ${res.status}`);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: itemsKey(table) });
    },
  });
}
