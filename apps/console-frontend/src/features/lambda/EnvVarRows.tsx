import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export interface EnvRow {
  key: string;
  value: string;
}

export function rowsToMap(rows: EnvRow[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of rows) {
    const k = r.key.trim();
    if (k) out[k] = r.value;
  }
  return out;
}

export function mapToRows(map: Record<string, string> | undefined): EnvRow[] {
  if (!map) return [];
  return Object.entries(map).map(([key, value]) => ({ key, value }));
}

export function EnvVarRows({
  rows,
  onChange,
}: {
  rows: EnvRow[];
  onChange: (rows: EnvRow[]) => void;
}) {
  const update = (i: number, patch: Partial<EnvRow>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const remove = (i: number) => onChange(rows.filter((_, idx) => idx !== i));
  const add = () => onChange([...rows, { key: "", value: "" }]);

  return (
    <div className="space-y-2">
      {rows.length === 0 ? (
        <p className="text-[13px] text-textMuted">No environment variables.</p>
      ) : (
        rows.map((row, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input
              placeholder="KEY"
              value={row.key}
              spellCheck={false}
              className="font-mono"
              onChange={(e) => update(i, { key: e.target.value })}
            />
            <Input
              placeholder="value"
              value={row.value}
              spellCheck={false}
              className="font-mono"
              onChange={(e) => update(i, { value: e.target.value })}
            />
            <Button
              variant="icon"
              type="button"
              title="Remove"
              onClick={() => remove(i)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))
      )}
      <Button variant="normal" size="sm" type="button" onClick={add}>
        <Plus className="h-3.5 w-3.5" /> Add variable
      </Button>
    </div>
  );
}
