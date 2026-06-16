import { useEffect, useState } from "react";
import { Download, Link2, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { JsonViewer } from "@/components/data/JsonViewer";
import { formatBytes, formatDate } from "@/lib/format";
import type { S3Object } from "./hooks";

const IMAGE_EXTS = ["png", "jpg", "jpeg", "gif", "webp", "svg"];
const TEXT_EXTS = ["txt", "json", "csv", "log", "md", "yml", "yaml", "xml"];
const MAX_TEXT_BYTES = 1_000_000;

function extOf(key: string): string {
  return key.split(".").pop()?.toLowerCase() ?? "";
}

export function objectKind(key: string): "image" | "text" | "other" {
  const ext = extOf(key);
  if (IMAGE_EXTS.includes(ext)) return "image";
  if (TEXT_EXTS.includes(ext)) return "text";
  return "other";
}

export function ObjectPreview({
  bucket,
  object,
  onDownload,
  onPresign,
}: {
  bucket: string;
  object: S3Object;
  onDownload: () => void;
  onPresign: () => void;
}) {
  const kind = objectKind(object.Key);
  const ext = extOf(object.Key);
  const downloadUrl = `/api/s3/buckets/${encodeURIComponent(
    bucket,
  )}/object?key=${encodeURIComponent(object.Key)}`;

  const tooLarge =
    typeof object.Size === "number" && object.Size > MAX_TEXT_BYTES;

  const [text, setText] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);

  useEffect(() => {
    if (kind !== "text" || tooLarge) return;
    let active = true;
    setLoadingText(true);
    setTextError(null);
    fetch(downloadUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`);
        return r.text();
      })
      .then((t) => {
        if (active) setText(t);
      })
      .catch((e: unknown) => {
        if (active)
          setTextError(e instanceof Error ? e.message : "Failed to load preview");
      })
      .finally(() => {
        if (active) setLoadingText(false);
      });
    return () => {
      active = false;
    };
  }, [downloadUrl, kind, tooLarge]);

  const meta = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-textMuted">
      <span>{formatBytes(object.Size)}</span>
      <span>{formatDate(object.LastModified)}</span>
    </div>
  );

  const actions = (
    <div className="flex items-center gap-2">
      <Button variant="normal" size="sm" onClick={onDownload}>
        <Download className="h-3.5 w-3.5" /> Download
      </Button>
      <Button variant="normal" size="sm" onClick={onPresign}>
        <Link2 className="h-3.5 w-3.5" /> Share link
      </Button>
    </div>
  );

  let body: React.ReactNode;
  if (kind === "image") {
    body = (
      <div className="flex justify-center rounded-lg border border-border bg-surface2 p-3">
        <img
          src={downloadUrl}
          alt={object.Key}
          className="max-h-[55vh] max-w-full rounded object-contain"
        />
      </div>
    );
  } else if (kind === "text" && !tooLarge) {
    if (loadingText) {
      body = (
        <div className="rounded-lg border border-border bg-surface2 px-4 py-6 text-center text-[13px] text-textMuted">
          Loading preview…
        </div>
      );
    } else if (textError) {
      body = (
        <div className="rounded-lg border border-error/40 bg-surface2 px-4 py-3 text-[13px] text-error">
          {textError}
        </div>
      );
    } else if (text !== null) {
      let data: unknown = text;
      if (ext === "json") {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }
      body = <JsonViewer data={data} maxHeight="55vh" />;
    } else {
      body = null;
    }
  } else {
    body = (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface2 px-4 py-10 text-center">
        <FileQuestion className="h-8 w-8 text-textMuted" />
        <p className="text-[13px] text-textMuted">
          {tooLarge
            ? "File is too large to preview inline."
            : "No inline preview available for this file type."}
        </p>
        <Button variant="primary" size="sm" onClick={onDownload}>
          <Download className="h-3.5 w-3.5" /> Download
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {meta}
        {actions}
      </div>
      {body}
    </div>
  );
}
