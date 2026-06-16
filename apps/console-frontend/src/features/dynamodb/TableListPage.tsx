import { useMemo, useState } from "react";
import { Plus, RefreshCw, Database } from "lucide-react";
import {
  useResourceList,
  useCreateResource,
  useDeleteResource,
} from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { JsonCreateDialog } from "@/components/data/JsonCreateDialog";
import { Button } from "@/components/ui/Button";
import { getResource } from "@/registry";

interface TableRow {
  TableName: string;
  [key: string]: unknown;
}

export function TableListPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const template = getResource("dynamodb", "tables")?.createTemplate;

  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList<{ TableNames?: string[] }>("dynamodb", "tables");
  const create = useCreateResource("dynamodb", "tables", {
    label: "Table",
    onSuccess: () => setCreateOpen(false),
  });
  const del = useDeleteResource("dynamodb", "tables", { label: "Table" });

  const rows = useMemo<TableRow[]>(
    () => (data?.TableNames ?? []).map((name) => ({ TableName: name })),
    [data],
  );

  const columns: TableColumn<TableRow>[] = [
    {
      key: "TableName",
      header: "Table name",
      linkTo: (row) =>
        `/services/dynamodb/tables/${encodeURIComponent(row.TableName)}`,
    },
  ];

  return (
    <div>
      <PageHeader serviceId="dynamodb"
        icon={<Database className="h-6 w-6 text-textSecondary" />}
        title="Tables"
        count={isLoading ? undefined : rows.length}
        description="DynamoDB tables store items in a NoSQL key-value model."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create table
            </Button>
          </>
        }
      />

      <Card>
        {isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <DataTable
            columns={columns}
            data={rows}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<Database className="h-8 w-8" />}
                title="No tables"
                description="Create a DynamoDB table to store items."
                action={
                  <Button variant="primary" onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" /> Create table
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label="Delete table"
                title="Delete table?"
                description={
                  <>
                    Delete <span className="font-mono">{row.TableName}</span>?
                    All items will be lost.
                  </>
                }
                loading={del.isPending}
                onConfirm={() => del.mutate(row.TableName)}
              />
            )}
          />
        )}
      </Card>

      <JsonCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create table"
        description="Provide the CreateTable input as JSON."
        template={template}
        submitting={create.isPending}
        onSubmit={(body) => create.mutate(body)}
      />
    </div>
  );
}

export default TableListPage;
