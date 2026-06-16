export function formatDate(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  let date: Date;
  if (typeof value === "number") {
    date = new Date(value < 1e12 ? value * 1000 : value);
  } else if (value instanceof Date) {
    date = value;
  } else {
    date = new Date(String(value));
  }
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatBytes(value: unknown): string {
  const bytes = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(bytes)) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const v = bytes / Math.pow(1024, i);
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function shortArn(value: unknown): string {
  if (typeof value !== "string") return String(value ?? "—");
  if (!value.startsWith("arn:")) return value;
  const parts = value.split(":");
  const resource = parts.slice(5).join(":");
  return resource || value;
}

export function lastSegment(value: unknown, sep = "/"): string {
  if (typeof value !== "string") return String(value ?? "—");
  const parts = value.split(sep).filter(Boolean);
  return parts[parts.length - 1] ?? value;
}
