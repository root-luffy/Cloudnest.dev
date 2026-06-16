import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const message =
    error instanceof Error ? error.message : "An unexpected error occurred.";
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-error" />
      <p className="text-[15px] font-bold text-text">Unable to load data</p>
      <p className="mt-1 max-w-md break-words text-[13px] text-textMuted">
        {message}
      </p>
      {onRetry && (
        <Button className="mt-4" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
