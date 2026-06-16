import type { ResourceDefinition, ServiceDefinition } from "./types";

export function defineService(service: ServiceDefinition): ServiceDefinition {
  return service;
}

export function defineResource(
  resource: ResourceDefinition,
): ResourceDefinition {
  return resource;
}
