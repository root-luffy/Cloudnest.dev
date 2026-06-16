import * as RadixAlert from "@radix-ui/react-alert-dialog";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  destructive,
  loading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  destructive?: boolean;
  loading?: boolean;
}) {
  return (
    <RadixAlert.Root open={open} onOpenChange={onOpenChange}>
      <RadixAlert.Portal>
        <RadixAlert.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <RadixAlert.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-surface p-5 shadow-2xl">
          <RadixAlert.Title className="text-[18px] font-light text-text">
            {title}
          </RadixAlert.Title>
          {description && (
            <RadixAlert.Description className="mt-2 text-[13px] text-textSecondary">
              {description}
            </RadixAlert.Description>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <RadixAlert.Cancel
              className="inline-flex h-8 items-center rounded border border-borderStrong bg-surface px-4 text-[14px] font-bold text-text hover:bg-surface3"
              disabled={loading}
            >
              {cancelLabel}
            </RadixAlert.Cancel>
            <RadixAlert.Action
              onClick={(e) => {
                e.preventDefault();
                onConfirm();
              }}
              disabled={loading}
              className={cn(
                "inline-flex h-8 items-center rounded px-4 text-[14px] font-bold text-white disabled:opacity-50",
                destructive
                  ? "bg-error hover:opacity-90"
                  : "bg-primary text-primaryText hover:bg-primaryHover",
              )}
            >
              {loading ? "Working…" : confirmLabel}
            </RadixAlert.Action>
          </div>
        </RadixAlert.Content>
      </RadixAlert.Portal>
    </RadixAlert.Root>
  );
}
