import { useMemo, useState } from "react";
import { RefreshCw, Cpu, Plus } from "lucide-react";
import { useResourceList, useDeleteResource } from "@/hooks/useResource";
import { CreateFunctionDialog } from "./CreateFunctionDialog";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";

interface FnRow {
  FunctionName: string;
  Runtime?: string;
  LastModified?: string;
  [key: string]: unknown;
}

export function FunctionListPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList<{ Functions?: FnRow[] }>("lambda", "functions");
  const del = useDeleteResource("lambda", "functions", { label: "Function" });
  const [createOpen, setCreateOpen] = useState(false);

  const rows = useMemo(() => data?.Functions ?? [], [data]);

  const columns: TableColumn<FnRow>[] = [
    {
      key: "FunctionName",
      header: "Function name",
      linkTo: (row) =>
        `/services/lambda/functions/${encodeURIComponent(row.FunctionName)}`,
    },
    {
      key: "Runtime",
      header: "Runtime",
      render: (v) => (v ? <Badge tone="info">{String(v)}</Badge> : "—"),
    },
    {
      key: "LastModified",
      header: "Last modified",
      render: (v) => formatDate(v),
    },
  ];

  return (
    <div>
      <PageHeader serviceId="lambda"
        icon={<Cpu className="h-6 w-6 text-textSecondary" />}
        title="Functions"
        count={isLoading ? undefined : rows.length}
        description="Lambda functions run your code in response to events."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create function
            </Button>
          </>
        }
      />

      <CreateFunctionDialog open={createOpen} onOpenChange={setCreateOpen} />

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
                icon={<Cpu className="h-8 w-8" />}
                title="No functions"
                description="Deploy a Lambda function to your LocalStack backend."
                action={
                  <Button
                    variant="primary"
                    onClick={() => setCreateOpen(true)}
                  >
                    <Plus className="h-4 w-4" /> Create function
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label="Delete function"
                title="Delete function?"
                description={
                  <>
                    Delete{" "}
                    <span className="font-mono">{row.FunctionName}</span>?
                  </>
                }
                loading={del.isPending}
                onConfirm={() => del.mutate(row.FunctionName)}
              />
            )}
          />
        )}
      </Card>
    </div>
  );
}

export default FunctionListPage;
