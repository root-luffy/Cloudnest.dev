import { useNavigate, useParams } from "react-router-dom";
import { Database } from "lucide-react";
import { useTableDescription } from "./hooks";
import { ItemsTab } from "./ItemsTab";
import { useDeleteResource } from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { JsonViewer } from "@/components/data/JsonViewer";
import { ErrorState } from "@/components/data/ErrorState";
import { Skeleton } from "@/components/data/Skeleton";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";

interface KeySchemaEntry {
  AttributeName?: string;
  KeyType?: string;
}
interface AttrDef {
  AttributeName?: string;
  AttributeType?: string;
}

export function TableDetailPage() {
  const { id = "" } = useParams();
  const name = decodeURIComponent(id);
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } =
    useTableDescription(name);
  const del = useDeleteResource("dynamodb", "tables", {
    label: "Table",
    onSuccess: () => navigate("/services/dynamodb/tables"),
  });

  const table = (data?.Table ?? {}) as Record<string, unknown>;
  const keySchema = (table.KeySchema as KeySchemaEntry[] | undefined) ?? [];
  const attrs = (table.AttributeDefinitions as AttrDef[] | undefined) ?? [];
  const status = table.TableStatus as string | undefined;
  const itemCount = table.ItemCount as number | undefined;

  const schema = (
    <div className="space-y-4">
      <Card className="p-4">
        <h3 className="mb-3 text-[14px] font-bold text-text">Key schema</h3>
        {keySchema.length === 0 ? (
          <p className="text-[13px] text-textMuted">No key schema.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {keySchema.map((k) => {
              const def = attrs.find(
                (a) => a.AttributeName === k.AttributeName,
              );
              return (
                <div
                  key={k.AttributeName}
                  className="rounded border border-border bg-surface2 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] text-text">
                      {k.AttributeName}
                    </span>
                    <Badge tone={k.KeyType === "HASH" ? "info" : "neutral"}>
                      {k.KeyType === "HASH" ? "Partition key" : "Sort key"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[12px] text-textMuted">
                    Type: {def?.AttributeType ?? "—"}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );

  return (
    <div>
      <PageHeader serviceId="dynamodb"
        icon={<Database className="h-6 w-6 text-textSecondary" />}
        title={name}
        description="DynamoDB table"
        actions={
          <>
            {status && (
              <Badge tone={status === "ACTIVE" ? "success" : "warning"}>
                {status}
              </Badge>
            )}
            <ConfirmDeleteButton
              label="Delete table"
              title="Delete table?"
              description={
                <>
                  Delete <span className="font-mono">{name}</span>? All items
                  will be lost.
                </>
              }
              loading={del.isPending}
              onConfirm={() => del.mutate(name)}
            />
          </>
        }
      />

      {isError ? (
        <Card className="p-4">
          <ErrorState error={error} onRetry={() => refetch()} />
        </Card>
      ) : isLoading ? (
        <Card className="space-y-2 p-4">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </Card>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Status" value={status ?? "—"} />
            <Stat label="Items" value={itemCount ?? 0} />
            <Stat
              label="Partition key"
              value={
                keySchema.find((k) => k.KeyType === "HASH")?.AttributeName ??
                "—"
              }
            />
            <Stat
              label="Sort key"
              value={
                keySchema.find((k) => k.KeyType === "RANGE")?.AttributeName ??
                "—"
              }
            />
          </div>
          <Tabs
            items={[
              {
                value: "items",
                label: "Items",
                content: <ItemsTab table={name} keySchema={keySchema} />,
              },
              { value: "schema", label: "Schema", content: schema },
              {
                value: "json",
                label: "JSON",
                content: <JsonViewer data={data} />,
              },
            ]}
          />
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-border bg-surface p-3">
      <div className="text-[11px] uppercase tracking-wide text-textMuted">
        {label}
      </div>
      <div className="mt-1 truncate text-[16px] font-light text-text">
        {value}
      </div>
    </div>
  );
}

export default TableDetailPage;
