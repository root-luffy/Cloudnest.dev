import { cn } from "@/lib/cn";

type Tone = "success" | "error" | "warning" | "neutral" | "info";

const tones: Record<Tone, string> = {
  success: "bg-success",
  error: "bg-error",
  warning: "bg-warning",
  neutral: "bg-textMuted",
  info: "bg-info",
};

export function StatusDot({
  tone = "neutral",
  pulse,
  className,
}: {
  tone?: Tone;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex h-2 w-2", className)}>
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
            tones[tone],
          )}
        />
      )}
      <span
        className={cn("relative inline-flex h-2 w-2 rounded-full", tones[tone])}
      />
    </span>
  );
}
