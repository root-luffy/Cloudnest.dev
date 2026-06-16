import type { ResourceDefinition } from "./types";

export function normalizeList(
  resource: ResourceDefinition,
  raw: unknown,
): Record<string, unknown>[] {
  if (!raw || typeof raw !== "object") return [];
  const container = raw as Record<string, unknown>;
  const items = container[resource.listKey];
  if (!Array.isArray(items)) return [];

  if (resource.stringList) {
    return items.map((v) => ({ [resource.idField]: v }));
  }

  if (resource.itemsPath) {
    const out: Record<string, unknown>[] = [];
    for (const entry of items) {
      const nested = (entry as Record<string, unknown>)?.[resource.itemsPath];
      if (Array.isArray(nested)) {
        for (const n of nested) out.push(n as Record<string, unknown>);
      }
    }
    return out;
  }

  return items as Record<string, unknown>[];
}

export function rowId(
  resource: ResourceDefinition,
  row: Record<string, unknown>,
): string {
  const raw = row[resource.idField];
  return raw === undefined || raw === null ? "" : String(raw);
}
