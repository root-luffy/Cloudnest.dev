import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

function syntaxHighlight(json: string) {
  const tokens = json.split(
    /("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
  );
  return tokens.map((tok, i) => {
    if (!tok) return null;
    let cls = "text-text";
    if (/^"/.test(tok)) {
      cls = /:\s*$/.test(tok) ? "text-link" : "text-success";
    } else if (/true|false/.test(tok)) {
      cls = "text-warning";
    } else if (/null/.test(tok)) {
      cls = "text-textMuted";
    } else if (/^-?\d/.test(tok)) {
      cls = "text-primary";
    }
    return (
      <span key={i} className={cls}>
        {tok}
      </span>
    );
  });
}

export function JsonViewer({
  data,
  className,
  maxHeight = "32rem",
}: {
  data: unknown;
  className?: string;
  maxHeight?: string;
}) {
  const [copied, setCopied] = useState(false);
  const text =
    typeof data === "string" ? data : JSON.stringify(data, null, 2);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };

  return (
    <div
      className={cn(
        "relative rounded border border-border bg-surface2",
        className,
      )}
    >
      <button
        onClick={copy}
        className="absolute right-2 top-2 inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-1 text-[12px] text-textSecondary hover:bg-surface3"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-success" /> Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" /> Copy
          </>
        )}
      </button>
      <pre
        className="overflow-auto p-3 font-mono text-[12.5px] leading-relaxed"
        style={{ maxHeight }}
      >
        <code>{syntaxHighlight(text)}</code>
      </pre>
    </div>
  );
}
