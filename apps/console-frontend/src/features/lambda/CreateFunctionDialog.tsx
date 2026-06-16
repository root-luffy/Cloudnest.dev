import { useState } from "react";
import { Code2, Upload } from "lucide-react";
import { useCreateFunction } from "./hooks";
import { EnvVarRows, rowsToMap, type EnvRow } from "./EnvVarRows";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

const DEFAULT_ROLE = "arn:aws:iam::000000000000:role/lambda-role";
const RUNTIMES = ["nodejs20.x", "nodejs18.x", "python3.12", "python3.11"];
const STARTER_CODE =
  "exports.handler = async (event) => ({ statusCode: 200, body: JSON.stringify(event) });";

type Mode = "inline" | "zip";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.onload = () => {
      const result = reader.result as string;
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(file);
  });
}

export function CreateFunctionDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [runtime, setRuntime] = useState(RUNTIMES[0]);
  const [handler, setHandler] = useState("index.handler");
  const [role, setRole] = useState(DEFAULT_ROLE);
  const [mode, setMode] = useState<Mode>("inline");
  const [code, setCode] = useState(STARTER_CODE);
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [envRows, setEnvRows] = useState<EnvRow[]>([]);

  const create = useCreateFunction({ onSuccess: () => handleClose() });

  function reset() {
    setName("");
    setRuntime(RUNTIMES[0]);
    setHandler("index.handler");
    setRole(DEFAULT_ROLE);
    setMode("inline");
    setCode(STARTER_CODE);
    setZipFile(null);
    setEnvRows([]);
  }

  function handleClose() {
    onOpenChange(false);
    reset();
  }

  const submit = async () => {
    const envVars = rowsToMap(envRows);
    const hasEnv = Object.keys(envVars).length > 0;
    const common = {
      name: name.trim(),
      runtime,
      handler: handler.trim() || "index.handler",
      role: role.trim() || DEFAULT_ROLE,
      envVars: hasEnv ? envVars : undefined,
    };

    if (mode === "zip") {
      if (!zipFile) return;
      const zipBase64 = await fileToBase64(zipFile);
      create.mutate({ ...common, mode: "zip", zipBase64 });
    } else {
      create.mutate({ ...common, mode: "inline", code });
    }
  };

  const canSubmit =
    name.trim().length > 0 && (mode === "inline" ? code.length > 0 : !!zipFile);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => (o ? onOpenChange(true) : handleClose())}
      title="Create function"
      description="Deploy a Lambda function to your LocalStack backend."
      size="lg"
      footer={
        <>
          <Button variant="normal" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={create.isPending}
            disabled={!canSubmit}
            onClick={submit}
          >
            Create function
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <Label htmlFor="fn-name">Function name</Label>
          <Input
            id="fn-name"
            value={name}
            placeholder="my-function"
            spellCheck={false}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="fn-runtime">Runtime</Label>
            <select
              id="fn-runtime"
              value={runtime}
              onChange={(e) => setRuntime(e.target.value)}
              className="h-8 w-full rounded-md border border-borderStrong bg-surface px-2.5 text-[14px] text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              {RUNTIMES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="fn-handler">Handler</Label>
            <Input
              id="fn-handler"
              value={handler}
              spellCheck={false}
              className="font-mono"
              onChange={(e) => setHandler(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="fn-role">Role ARN</Label>
          <Input
            id="fn-role"
            value={role}
            spellCheck={false}
            className="font-mono"
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div>
          <Label>Code source</Label>
          <div className="mb-2 flex gap-1 rounded-md border border-border bg-surface2 p-0.5">
            <ModeButton
              active={mode === "inline"}
              onClick={() => setMode("inline")}
            >
              <Code2 className="h-3.5 w-3.5" /> Inline code
            </ModeButton>
            <ModeButton active={mode === "zip"} onClick={() => setMode("zip")}>
              <Upload className="h-3.5 w-3.5" /> Upload .zip
            </ModeButton>
          </div>

          {mode === "inline" ? (
            <Textarea
              rows={6}
              value={code}
              spellCheck={false}
              onChange={(e) => setCode(e.target.value)}
            />
          ) : (
            <div className="rounded-md border border-dashed border-borderStrong bg-surface2 p-4">
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={(e) => setZipFile(e.target.files?.[0] ?? null)}
                className="block w-full text-[13px] text-textSecondary file:mr-3 file:rounded file:border-0 file:bg-surface3 file:px-3 file:py-1.5 file:text-[13px] file:font-semibold file:text-text hover:file:bg-border"
              />
              {zipFile && (
                <p className="mt-2 font-mono text-[12px] text-textMuted">
                  {zipFile.name}
                </p>
              )}
            </div>
          )}
        </div>

        <div>
          <Label>Environment variables</Label>
          <EnvVarRows rows={envRows} onChange={setEnvRows} />
        </div>
      </div>
    </Dialog>
  );
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex flex-1 items-center justify-center gap-1.5 rounded px-3 py-1.5 text-[13px] font-semibold transition-colors",
        active
          ? "bg-surface text-text shadow-sm"
          : "text-textMuted hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
