import { useHealth } from "@/hooks/useHealth";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tooltip } from "@/components/ui/Tooltip";

export function HealthIndicator() {
  const { data, isError, isLoading } = useHealth();
  const up = data?.ok && !isError;
  const label = isLoading ? "Checking…" : up ? "Running" : "Down";

  return (
    <Tooltip
      content={
        <div className="text-[12px]">
          <div className="font-bold">LocalStack {label}</div>
          {data?.endpoint && (
            <div className="text-textMuted">{data.endpoint}</div>
          )}
          {data?.edition && (
            <div className="text-textMuted">Edition: {data.edition}</div>
          )}
        </div>
      }
    >
      <div className="flex items-center gap-1.5 rounded px-2 py-1 text-[12px] text-white/85 hover:bg-topbarHover">
        <StatusDot tone={up ? "success" : "error"} pulse={up} />
        <span className="hidden sm:inline">{label}</span>
      </div>
    </Tooltip>
  );
}
