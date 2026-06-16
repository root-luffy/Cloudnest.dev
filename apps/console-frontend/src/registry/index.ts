import type { Category, ResourceDefinition, ServiceDefinition } from "./types";
import { SERVICES } from "./services";

export const SERVICE_REGISTRY: ServiceDefinition[] = [...SERVICES].sort((a, b) =>
  a.name.localeCompare(b.name),
);

export const CATEGORY_ORDER: Category[] = [
  "Compute",
  "Storage",
  "Database",
  "Networking",
  "Messaging",
  "Analytics",
  "Security",
  "Management",
  "Other",
];

export function getService(id: string): ServiceDefinition | undefined {
  return SERVICE_REGISTRY.find((s) => s.id === id);
}

export function getResource(
  serviceId: string,
  type: string,
): ResourceDefinition | undefined {
  return getService(serviceId)?.resources.find((r) => r.type === type);
}

export function servicesByCategory(): Record<Category, ServiceDefinition[]> {
  const map = {} as Record<Category, ServiceDefinition[]>;
  for (const cat of CATEGORY_ORDER) map[cat] = [];
  for (const service of SERVICE_REGISTRY) {
    (map[service.category] ??= []).push(service);
  }
  return map;
}

export type { ServiceDefinition, ResourceDefinition, Category };
