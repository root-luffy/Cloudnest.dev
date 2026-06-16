export type CommandCtor = new (input: any) => any;

export interface ListMapping {
  command: CommandCtor;
  input?: (query: Record<string, unknown>) => Record<string, unknown>;
}

export interface GetMapping {
  command: CommandCtor;
  input: (id: string) => Record<string, unknown>;
}

export interface CreateMapping {
  command: CommandCtor;
  input: (body: Record<string, unknown>) => Record<string, unknown>;
}

export interface RemoveMapping {
  command: CommandCtor;
  input: (id: string) => Record<string, unknown>;
}

export interface ResourceMapping {
  list: ListMapping;
  get?: GetMapping;
  create?: CreateMapping;
  remove?: RemoveMapping;
}

export type ServiceRegistry = Record<string, Record<string, ResourceMapping>>;
