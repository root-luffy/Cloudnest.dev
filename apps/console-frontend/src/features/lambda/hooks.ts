import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";
import { resourceListKey } from "@/hooks/useResource";

export interface LambdaConfig {
  Configuration?: Record<string, unknown>;
  [key: string]: unknown;
}

export function useFunctionConfig(name: string | undefined) {
  return useQuery<LambdaConfig>({
    queryKey: ["lambda-fn", name],
    queryFn: () =>
      api.get<LambdaConfig>(
        `/lambda/functions/${encodeURIComponent(name ?? "")}`,
      ),
    enabled: Boolean(name),
  });
}

export interface FunctionConfiguration {
  FunctionName?: string;
  Runtime?: string;
  Handler?: string;
  Role?: string;
  State?: string;
  LastModified?: string;
  MemorySize?: number;
  Timeout?: number;
  Environment?: { Variables?: Record<string, string> };
  [key: string]: unknown;
}

export function useFunctionConfiguration(name: string | undefined) {
  return useQuery<FunctionConfiguration>({
    queryKey: ["lambda-fn-config", name],
    queryFn: () =>
      api.get<FunctionConfiguration>(
        `/lambda/functions/${encodeURIComponent(name ?? "")}/config`,
      ),
    enabled: Boolean(name),
    refetchInterval: (query) =>
      query.state.data?.State === "Pending" ? 1500 : false,
  });
}

export interface CreateFunctionBody {
  name: string;
  runtime?: string;
  handler?: string;
  role?: string;
  envVars?: Record<string, string>;
  mode: "inline" | "zip";
  code?: string;
  zipBase64?: string;
}

export function useCreateFunction(options?: { onSuccess?: () => void }) {
  const qc = useQueryClient();
  return useMutation<unknown, Error, CreateFunctionBody>({
    mutationFn: (body) => api.post("/lambda/functions", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: resourceListKey("lambda", "functions") });
      toast.success("Function created");
      options?.onSuccess?.();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create function");
    },
  });
}

export interface UpdateConfigBody {
  envVars?: Record<string, string>;
  handler?: string;
  runtime?: string;
  timeout?: number;
  memorySize?: number;
}

export function useUpdateConfig(name: string) {
  const qc = useQueryClient();
  return useMutation<unknown, Error, UpdateConfigBody>({
    mutationFn: (body) =>
      api.put(`/lambda/functions/${encodeURIComponent(name)}/config`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lambda-fn-config", name] });
      qc.invalidateQueries({ queryKey: ["lambda-fn", name] });
      toast.success("Configuration saved");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to save configuration",
      );
    },
  });
}

export interface InvokeResult {
  statusCode?: number;
  payload?: unknown;
  functionError?: string | null;
  logs?: string | null;
  [key: string]: unknown;
}

export function useInvokeFunction(name: string) {
  return useMutation<InvokeResult, Error, unknown>({
    mutationFn: (payload: unknown) =>
      api.post<InvokeResult>(
        `/lambda/functions/${encodeURIComponent(name)}/invoke`,
        payload,
      ),
  });
}
