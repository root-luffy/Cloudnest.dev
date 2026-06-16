import type { ReactNode } from "react";

export type Category =
  | "Compute"
  | "Storage"
  | "Database"
  | "Networking"
  | "Messaging"
  | "Analytics"
  | "Security"
  | "Management"
  | "Other";

export interface ColumnDef {
  key: string;
  header: string;
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
  isId?: boolean;
  width?: number;
  mono?: boolean;
}

export interface CustomPages {
  list?: boolean;
  detail?: boolean;
  create?: boolean;
}

export interface ResourceDefinition {
  type: string;
  label: string;
  labelSingular: string;
  listKey: string;
  itemsPath?: string;
  columns: ColumnDef[];
  idField: string;
  createTemplate?: Record<string, unknown>;
  customPages?: CustomPages;
  stringList?: boolean;
  description?: string;
}

export interface ServiceDefinition {
  id: string;
  name: string;
  category: Category;
  description?: string;
  resources: ResourceDefinition[];
  infoOnly?: boolean;
}
