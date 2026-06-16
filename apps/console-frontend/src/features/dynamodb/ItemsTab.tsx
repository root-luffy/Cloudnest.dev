import { useMemo, useState } from "react";
import { Plus, RefreshCw, Database } from "lucide-react";
import { toast } from "sonner";
import {
  useTableItems,
  useCreateItem,
  useDeleteItem,
  type DynamoItem,
} from "./hooks";
import { Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { JsonViewer } from "@/components/data/JsonViewer";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Label, Textarea } from "@/components/ui/Input";

interface KeySchemaEntry {
  AttributeName?: string;
  KeyType?: string;
}

const MAX_COLUMNS = 8;

function CellValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-textMuted">—</span>;
  }
  if (typeof value === "object") {
    return (
      <span className="font-mono text-[12px] text-textMuted">
        {JSON.stringify(value)}
      </span>
    );
  }
  return <span>{String(value)}</span>;
}

export function ItemsTab({
  table,
  keySchema,
}: {
  table: string;
  keySchema: KeySchemaEntry[];
}) {
  const items = useTableItems(table);
  const createItem = useCreateItem(table);
  const deleteItem = useDeleteItem(table);

  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [viewing, setViewing] = useState<DynamoItem | null>(null);

  const hashKey = keySchema.find((k) => k.KeyType === "HASH")?.AttributeName;
  const rangeKey = keySchema.find((k) => k.KeyType === "RANGE")?.AttributeName;
  const keyNames = useMemo(
    () => [hashKey, rangeKey].filter((k): k is string => Boolean(k)),
    [hashKey, rangeKey],
  );

  const rows = items.data?.items ?? [];

  const columns = useMemo<TableColumn<DynamoItem>[]>(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const k of keyNames) {
      if (!seen.has(k)) {
        seen.add(k);
        ordered.push(k);
      }
    }
    for (const row of rows) {
      for (const key of Object.keys(row)) {
        if (!seen.has(key)) {
          seen.add(key);
          ordered.push(key);
        }
      }
    }
    return ordered.slice(0, MAX_COLUMNS).map((key) => ({
      key,
      header: keyNames.includes(key) ? `${key} *` : key,
      render: (value: unknown) => <CellValue value={value} />,
    }));
  }, [rows, keyNames]);

  const buildKey = (row: DynamoItem): Record<string, unknown> => {
    const key: Record<string, unknown> = {};
    for (const name of keyNames) {
      key[name] = row[name];
    }
    return key;
  };

  const openAdd = () => {
    const template: Record<string, unknown> = {};
    for (const name of keyNames) {
      template[name] = "";
    }
    setDraft(JSON.stringify(template, null, 2));
    setAddOpen(true);
  };

  const submitAdd = () => {
    let parsed: DynamoItem;
    try {
      parsed = JSON.parse(draft) as DynamoItem;
    } catch {
      toast.error("Invalid JSON", {
        description: "Please provide a valid JSON object.",
      });
      return;
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      toast.error("Item must be a JSON object");
      return;
    }
    createItem.mutate(parsed, {
      onSuccess: () => {
        toast.success("Item added");
        setAddOpen(false);
      },
      onError: (err) =>
        toast.error("Failed to add item", { description: err.message }),
    });
  };

  const removeItem = (row: DynamoItem) => {
    deleteItem.mutate(buildKey(row), {
      onSuccess: () => toast.success("Item deleted"),
      onError: (err) =>
        toast.error("Failed to delete item", { description: err.message }),
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-textMuted">
          {items.data ? `${rows.length} item${rows.length === 1 ? "" : "s"}` : "—"}
        </span>
        <div className="flex items-center gap-2">
          <Button onClick={() => items.refetch()} loading={items.isFetching}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add item
          </Button>
        </div>
      </div>

      {items.isError ? (
        <Card className="p-4">
          <ErrorState error={items.error} onRetry={() => items.refetch()} />
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <DataTable
            columns={columns}
            data={rows}
            loading={items.isLoading}
            emptyState={
              <EmptyState
                icon={<Database className="h-8 w-8" />}
                title="No items"
                description="No items — add one to get started."
                action={
                  <Button variant="primary" onClick={openAdd}>
                    <Plus className="h-4 w-4" /> Add item
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Button size="sm" onClick={() => setViewing(row)}>
                  View
                </Button>
                {keyNames.length > 0 && (
                  <ConfirmDeleteButton
                    iconOnly
                    label="Delete item"
                    title="Delete item?"
                    description="This item will be permanently removed."
                    loading={deleteItem.isPending}
                    onConfirm={() => removeItem(row)}
                  />
                )}
              </div>
            )}
          />
        </Card>
      )}

      <Dialog
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add item"
        description="Provide the item as a JSON object."
        size="lg"
        footer={
          <>
            <Button onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              loading={createItem.isPending}
              onClick={submitAdd}
            >
              Add item
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <Label htmlFor="ddb-item-json">Item (JSON)</Label>
          <Textarea
            id="ddb-item-json"
            rows={14}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            spellCheck={false}
          />
        </div>
      </Dialog>

      <Dialog
        open={viewing !== null}
        onOpenChange={(o) => !o && setViewing(null)}
        title="Item"
        size="lg"
      >
        <JsonViewer data={viewing} />
      </Dialog>
    </div>
  );
}
