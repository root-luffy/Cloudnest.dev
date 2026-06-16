import { useCallback, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  RefreshCw,
  Upload,
  Download,
  HardDrive,
  FileText,
  Folder,
  ChevronRight,
  Link2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  useS3Objects,
  useUploadObject,
  useDeleteObject,
  usePresign,
  type S3Object,
} from "./hooks";
import { ObjectPreview } from "./ObjectPreview";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { Dialog } from "@/components/ui/Dialog";
import { AlertDialog } from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { CodeBlock } from "@/components/connect/CodeBlock";
import { cn } from "@/lib/cn";
import { formatBytes, formatDate } from "@/lib/format";
import { toast } from "sonner";

type Row =
  | { kind: "folder"; id: string; name: string; prefix: string }
  | { kind: "file"; id: string; name: string; object: S3Object };

function basename(key: string): string {
  const parts = key.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? key;
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.readAsDataURL(file);
  });
}

export function ObjectBrowserPage() {
  const { id: bucket = "" } = useParams();

  const [prefix, setPrefix] = useState("");

  const [uploadOpen, setUploadOpen] = useState(false);
  const [key, setKey] = useState("");
  const [body, setBody] = useState("");
  const [encoding, setEncoding] = useState<"utf-8" | "base64">("utf-8");
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<S3Object | null>(null);
  const [presignKey, setPresignKey] = useState<string | null>(null);
  const [presignMethod, setPresignMethod] = useState<"get" | "put">("get");
  const [presignUrl, setPresignUrl] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useS3Objects(bucket, prefix || undefined, "/");
  const upload = useUploadObject(bucket);
  const del = useDeleteObject(bucket);
  const presign = usePresign(bucket);

  const rows = useMemo<Row[]>(() => {
    const folders: Row[] = (data?.CommonPrefixes ?? [])
      .map((p) => p.Prefix)
      .filter((p): p is string => Boolean(p))
      .map((p) => ({
        kind: "folder" as const,
        id: `folder:${p}`,
        name: basename(p),
        prefix: p,
      }));
    const files: Row[] = (data?.Contents ?? [])
      .filter((o) => o.Key && o.Key !== prefix)
      .map((o) => ({
        kind: "file" as const,
        id: `file:${o.Key}`,
        name: basename(o.Key),
        object: o,
      }));
    return [...folders, ...files];
  }, [data, prefix]);

  const fileKeys = useMemo(
    () =>
      rows.flatMap((r) => (r.kind === "file" ? [r.object.Key] : [])),
    [rows],
  );

  const breadcrumbs = useMemo(() => {
    const segs = prefix.split("/").filter(Boolean);
    let acc = "";
    return segs.map((seg) => {
      acc += `${seg}/`;
      return { name: seg, prefix: acc };
    });
  }, [prefix]);

  const navigateTo = (next: string) => {
    setPrefix(next);
    setSelected(new Set());
  };

  const onFile = (file: File) => {
    void readAsBase64(file).then((base64) => {
      setKey(file.name);
      setFileName(file.name);
      setBody(base64);
      setEncoding("base64");
    });
  };

  const resetForm = () => {
    setUploadOpen(false);
    setKey("");
    setBody("");
    setEncoding("utf-8");
    setFileName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = () => {
    if (!key.trim()) return;
    const k = key.trim();
    const fullKey = k.includes("/") ? k : `${prefix}${k}`;
    upload.mutate({ key: fullKey, body, encoding }, { onSuccess: resetForm });
  };

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;
      let ok = 0;
      for (const file of list) {
        try {
          const base64 = await readAsBase64(file);
          await upload.mutateAsync({
            key: `${prefix}${file.name}`,
            body: base64,
            encoding: "base64",
          });
          ok += 1;
        } catch {
        }
      }
      if (list.length > 1) toast.success(`Uploaded ${ok}/${list.length} files`);
    },
    [prefix, upload],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files);
  };

  const download = (obj: S3Object) => {
    const url = `/api/s3/buckets/${encodeURIComponent(bucket)}/object?key=${encodeURIComponent(
      obj.Key,
    )}`;
    window.open(url, "_blank");
  };

  const openPresign = (key: string, method: "get" | "put") => {
    setPresignKey(key);
    setPresignMethod(method);
    setPresignUrl(null);
    presign.mutate(
      { key, method },
      { onSuccess: (res) => setPresignUrl(res.url) },
    );
  };

  const switchPresignMethod = (method: "get" | "put") => {
    if (!presignKey) return;
    setPresignMethod(method);
    setPresignUrl(null);
    presign.mutate(
      { key: presignKey, method },
      { onSuccess: (res) => setPresignUrl(res.url) },
    );
  };

  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const allSelected =
    fileKeys.length > 0 && fileKeys.every((k) => selected.has(k));
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(fileKeys));

  const runBulkDelete = async () => {
    const keys = [...selected];
    setBulkDeleting(true);
    let ok = 0;
    for (const k of keys) {
      try {
        await del.mutateAsync(k);
        ok += 1;
      } catch {
      }
    }
    setBulkDeleting(false);
    setBulkConfirm(false);
    setSelected(new Set());
    toast.success(`Deleted ${ok}/${keys.length} object${keys.length === 1 ? "" : "s"}`);
  };

  const columns: TableColumn<Row>[] = [
    {
      key: "select",
      header: "",
      width: 40,
      render: (_v, row) =>
        row.kind === "file" ? (
          <input
            type="checkbox"
            checked={selected.has(row.object.Key)}
            onClick={(e) => e.stopPropagation()}
            onChange={() => toggle(row.object.Key)}
            className="h-3.5 w-3.5 cursor-pointer accent-accent"
            aria-label={`Select ${row.name}`}
          />
        ) : null,
    },
    {
      key: "name",
      header: "Name",
      render: (_v, row) =>
        row.kind === "folder" ? (
          <button
            onClick={() => navigateTo(row.prefix)}
            className="flex items-center gap-1.5 font-bold text-link hover:underline"
          >
            <Folder className="h-3.5 w-3.5" />
            {row.name}/
          </button>
        ) : (
          <button
            onClick={() => setPreview(row.object)}
            className="flex items-center gap-1.5 font-bold text-link hover:underline"
          >
            <FileText className="h-3.5 w-3.5" />
            {row.name}
          </button>
        ),
    },
    {
      key: "size",
      header: "Size",
      render: (_v, row) =>
        row.kind === "file" ? formatBytes(row.object.Size) : "—",
    },
    {
      key: "modified",
      header: "Last modified",
      render: (_v, row) =>
        row.kind === "file" ? formatDate(row.object.LastModified) : "—",
    },
  ];

  return (
    <div>
      <PageHeader
        serviceId="s3"
        icon={<HardDrive className="h-6 w-6 text-textSecondary" />}
        title={bucket}
        count={isLoading ? undefined : rows.length}
        description="Objects stored in this bucket."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" /> Upload
            </Button>
          </>
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-1 text-[13px] text-textMuted">
        <button
          onClick={() => navigateTo("")}
          className={cn(
            "rounded px-1.5 py-0.5 hover:bg-surface3 hover:text-text",
            prefix === "" && "font-bold text-text",
          )}
        >
          {bucket}
        </button>
        {breadcrumbs.map((b, i) => (
          <span key={b.prefix} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <button
              onClick={() => navigateTo(b.prefix)}
              className={cn(
                "rounded px-1.5 py-0.5 hover:bg-surface3 hover:text-text",
                i === breadcrumbs.length - 1 && "font-bold text-text",
              )}
            >
              {b.name}
            </button>
          </span>
        ))}
      </div>

      {fileKeys.length > 0 && (
        <label className="mb-2 flex w-fit cursor-pointer items-center gap-1.5 text-[12px] text-textMuted hover:text-text">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="h-3.5 w-3.5 cursor-pointer accent-accent"
          />
          Select all files
        </label>
      )}

      {selected.size > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-lg border border-border bg-surface2 px-4 py-2 text-[13px]">
          <span className="text-textSecondary">
            {selected.size} object{selected.size === 1 ? "" : "s"} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="link"
              size="sm"
              onClick={() => setSelected(new Set())}
            >
              Clear
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setBulkConfirm(true)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete selected
            </Button>
          </div>
        </div>
      )}

      <Card>
        {isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!dragging) setDragging(true);
            }}
            onDragLeave={(e) => {
              if (e.currentTarget === e.target) setDragging(false);
            }}
            onDrop={onDrop}
            className={cn(
              "relative transition-colors",
              dragging && "ring-2 ring-inset ring-accent/60",
            )}
          >
            {dragging && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-surface/80 backdrop-blur-[1px]">
                <div className="flex items-center gap-2 rounded-lg border border-accent/50 bg-surface2 px-4 py-2 text-[13px] font-bold text-text">
                  <UploadCloud className="h-4 w-4 text-accent" />
                  Drop files to upload to{" "}
                  <span className="font-mono">{prefix || bucket + "/"}</span>
                </div>
              </div>
            )}
            <DataTable
              columns={columns}
              data={rows}
              loading={isLoading}
              emptyState={
                <EmptyState
                  icon={<UploadCloud className="h-8 w-8" />}
                  title="No objects"
                  description="This folder is empty. Drag files here or upload to get started."
                  action={
                    <Button
                      variant="primary"
                      onClick={() => setUploadOpen(true)}
                    >
                      <Upload className="h-4 w-4" /> Upload object
                    </Button>
                  }
                />
              }
              rowActions={(row) =>
                row.kind === "file" ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="icon"
                      title="Presigned URL"
                      onClick={() => openPresign(row.object.Key, "get")}
                    >
                      <Link2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="icon"
                      title="Download"
                      onClick={() => download(row.object)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="icon"
                      title="Delete object"
                      onClick={() => {
                        setSelected(new Set([row.object.Key]));
                        setBulkConfirm(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                ) : null
              }
            />
          </div>
        )}
      </Card>

      <Dialog
        open={preview !== null}
        onOpenChange={(o) => !o && setPreview(null)}
        title={preview ? basename(preview.Key) : ""}
        description={preview?.Key}
        size="lg"
      >
        {preview && (
          <ObjectPreview
            bucket={bucket}
            object={preview}
            onDownload={() => download(preview)}
            onPresign={() => openPresign(preview.Key, "get")}
          />
        )}
      </Dialog>

      <Dialog
        open={presignKey !== null}
        onOpenChange={(o) => {
          if (!o) {
            setPresignKey(null);
            setPresignUrl(null);
          }
        }}
        title="Presigned URL"
        description={presignKey ?? undefined}
        size="lg"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-1 rounded-md border border-border bg-surface2 p-1">
            {(["get", "put"] as const).map((m) => (
              <button
                key={m}
                onClick={() => switchPresignMethod(m)}
                className={cn(
                  "flex-1 rounded px-3 py-1 text-[13px] font-bold transition-colors",
                  presignMethod === m
                    ? "bg-surface text-text shadow-sm"
                    : "text-textMuted hover:text-text",
                )}
              >
                {m === "get" ? "GET (download / share)" : "PUT (upload target)"}
              </button>
            ))}
          </div>
          {presign.isPending && !presignUrl ? (
            <div className="rounded-lg border border-border bg-surface2 px-4 py-6 text-center text-[13px] text-textMuted">
              Generating URL…
            </div>
          ) : presignUrl ? (
            <CodeBlock code={presignUrl} />
          ) : null}
          <p className="text-[12px] text-textMuted">
            This URL grants temporary{" "}
            {presignMethod === "get" ? "read" : "write"} access and expires in 1
            hour.
          </p>
        </div>
      </Dialog>

      <AlertDialog
        open={bulkConfirm}
        onOpenChange={(o) => !o && setBulkConfirm(false)}
        title={selected.size === 1 ? "Delete object?" : "Delete objects?"}
        description={
          selected.size === 1 ? (
            <>
              Delete{" "}
              <span className="font-mono">{[...selected][0]}</span>? This cannot
              be undone.
            </>
          ) : (
            <>
              Delete {selected.size} selected objects? This cannot be undone.
            </>
          )
        }
        confirmLabel="Delete"
        destructive
        loading={bulkDeleting}
        onConfirm={() => void runBulkDelete()}
      />

      <Dialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        title="Upload object"
        description={
          prefix
            ? `Uploading into ${prefix}`
            : "Upload a file or enter text content directly."
        }
        size="lg"
        footer={
          <>
            <Button onClick={resetForm}>Cancel</Button>
            <Button
              variant="primary"
              loading={upload.isPending}
              disabled={!key.trim()}
              onClick={submit}
            >
              Upload
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <Label>File (optional)</Label>
            <input
              ref={fileRef}
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
              }}
              className="block w-full text-[13px] text-textSecondary file:mr-3 file:rounded file:border file:border-borderStrong file:bg-surface file:px-3 file:py-1.5 file:text-[13px] file:font-bold file:text-text hover:file:bg-surface3"
            />
          </div>
          <div>
            <Label htmlFor="object-key">Object key</Label>
            <Input
              id="object-key"
              value={key}
              placeholder="path/to/object.txt"
              onChange={(e) => setKey(e.target.value)}
            />
            {prefix && !key.includes("/") && (
              <p className="mt-1 text-[12px] text-textMuted">
                Will be stored as{" "}
                <span className="font-mono text-text">
                  {prefix}
                  {key || "…"}
                </span>
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="object-body">Content</Label>
            {encoding === "base64" ? (
              <div className="flex items-center justify-between rounded border border-border bg-surface2 px-3 py-2 text-[13px] text-textMuted">
                <span>
                  Binary file{" "}
                  <span className="font-mono text-text">{fileName}</span> loaded.
                  It will be uploaded as-is.
                </span>
                <Button
                  variant="link"
                  onClick={() => {
                    setBody("");
                    setEncoding("utf-8");
                    setFileName("");
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Clear
                </Button>
              </div>
            ) : (
              <Textarea
                id="object-body"
                rows={8}
                value={body}
                placeholder="Object body…"
                onChange={(e) => setBody(e.target.value)}
              />
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default ObjectBrowserPage;
