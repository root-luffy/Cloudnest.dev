import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";

export function JsonCreateDialog({
  open,
  onOpenChange,
  title,
  description,
  template,
  submitting,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  template?: Record<string, unknown>;
  submitting?: boolean;
  onSubmit: (body: unknown) => void;
}) {
  const initial = JSON.stringify(template ?? {}, null, 2);
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValue(JSON.stringify(template ?? {}, null, 2));
      setError(null);
    }
  }, [open, template]);

  const submit = () => {
    let parsed: unknown;
    try {
      parsed = value.trim() ? JSON.parse(value) : {};
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
      return;
    }
    setError(null);
    onSubmit(parsed);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description ?? "Provide the AWS SDK input as JSON."}
      size="lg"
      footer={
        <>
          <Button onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} loading={submitting}>
            Create
          </Button>
        </>
      }
    >
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        rows={14}
        className="min-h-[280px]"
      />
      {error && <p className="mt-2 text-[13px] text-error">{error}</p>}
    </Dialog>
  );
}
