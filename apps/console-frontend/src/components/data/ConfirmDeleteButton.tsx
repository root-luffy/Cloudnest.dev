import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AlertDialog } from "@/components/ui/AlertDialog";

export function ConfirmDeleteButton({
  label = "Delete",
  title = "Delete resource?",
  description = "This action cannot be undone.",
  onConfirm,
  loading,
  variant = "danger",
  iconOnly,
}: {
  label?: string;
  title?: string;
  description?: React.ReactNode;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
  variant?: "danger" | "icon";
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {iconOnly || variant === "icon" ? (
        <Button
          variant="icon"
          aria-label={label}
          title={label}
          onClick={() => setOpen(true)}
        >
          <Trash2 className="h-4 w-4 text-error" />
        </Button>
      ) : (
        <Button variant="danger" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" /> {label}
        </Button>
      )}
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel="Delete"
        destructive
        loading={loading}
        onConfirm={async () => {
          await onConfirm();
          setOpen(false);
        }}
      />
    </>
  );
}
