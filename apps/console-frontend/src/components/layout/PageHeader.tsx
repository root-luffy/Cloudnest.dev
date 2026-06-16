import type { ReactNode } from "react";
import { ConnectButton } from "@/components/connect/ConnectButton";

export function PageHeader({
  title,
  count,
  description,
  actions,
  icon,
  serviceId,
}: {
  title: ReactNode;
  count?: number;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  serviceId?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="flex items-center gap-2.5 font-display text-[26px] font-semibold leading-tight tracking-tight text-text">
          {icon}
          <span className="truncate">{title}</span>
          {count !== undefined && (
            <span className="rounded-full bg-surface3 px-2 py-0.5 font-sans text-[12px] font-semibold text-textMuted">
              {count}
            </span>
          )}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] text-textMuted">
            {description}
          </p>
        )}
      </div>
      {(actions || serviceId) && (
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          {serviceId && <ConnectButton serviceId={serviceId} />}
        </div>
      )}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-lg border border-border bg-surface shadow-card ${className}`}
    >
      {children}
    </div>
  );
}
