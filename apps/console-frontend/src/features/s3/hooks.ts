import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";

export interface S3Object {
  Key: string;
  Size?: number;
  LastModified?: string;
  [key: string]: unknown;
}

export interface S3CommonPrefix {
  Prefix: string;
  [key: string]: unknown;
}

interface ObjectsResponse {
  Contents?: S3Object[];
  CommonPrefixes?: S3CommonPrefix[];
  [key: string]: unknown;
}

export interface PresignResponse {
  url: string;
  expiresIn: number;
}

export function useS3Objects(
  bucket: string,
  prefix?: string,
  delimiter?: string,
) {
  return useQuery({
    queryKey: ["s3-objects", bucket, prefix ?? "", delimiter ?? ""],
    queryFn: () =>
      api.get<ObjectsResponse>(
        `/s3/buckets/${encodeURIComponent(bucket)}/objects`,
        { prefix, delimiter },
      ),
    enabled: Boolean(bucket),
  });
}

export function useUploadObject(bucket: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      body,
      encoding,
    }: {
      key: string;
      body: string;
      encoding: "utf-8" | "base64";
    }) =>
      api.post(`/s3/buckets/${encodeURIComponent(bucket)}/objects`, {
        key,
        body,
        encoding,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["s3-objects", bucket] });
      toast.success("Object uploaded");
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Upload failed"),
  });
}

export function useDeleteObject(bucket: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      api.del(`/s3/buckets/${encodeURIComponent(bucket)}/objects`, {
        key,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["s3-objects", bucket] });
      toast.success("Object deleted");
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Delete failed"),
  });
}

export function usePresign(bucket: string) {
  return useMutation({
    mutationFn: ({ key, method }: { key: string; method: "get" | "put" }) =>
      api.get<PresignResponse>(
        `/s3/buckets/${encodeURIComponent(bucket)}/presign`,
        { key, method },
      ),
    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Failed to generate presigned URL",
      ),
  });
}
