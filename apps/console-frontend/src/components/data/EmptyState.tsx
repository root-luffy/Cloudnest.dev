import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({
  title = "No resources",
  description,
  icon,
  action,
}: {
  title?: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 text-textDisabled">
        {icon ?? <Inbox className="h-8 w-8" />}
      </div>
      <p className="text-[15px] font-bold text-text">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-[13px] text-textMuted">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
