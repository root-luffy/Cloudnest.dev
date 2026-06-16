import { useMemo } from "react";
import { RefreshCw, ScrollText } from "lucide-react";
import { useLogGroups, type LogGroup } from "./hooks";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { Button } from "@/components/ui/Button";
import { formatBytes, formatDate } from "@/lib/format";

export function LogGroupListPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useLogGroups();

  const rows = useMemo<LogGroup[]>(() => data?.logGroups ?? [], [data]);

  const columns: TableColumn<LogGroup>[] = [
    {
      key: "logGroupName",
      header: "Name",
      render: (v) => String(v ?? "—"),
      linkTo: (row) =>
        `/services/logs/log-groups/${encodeURIComponent(
          row.logGroupName ?? "",
        )}`,
    },
    {
      key: "storedBytes",
      header: "Stored",
      render: (v) => formatBytes(v),
    },
    {
      key: "retentionInDays",
      header: "Retention",
      render: (v) =>
        v === null || v === undefined ? "Never expire" : `${v} days`,
    },
    {
      key: "creationTime",
      header: "Created",
      render: (v) => formatDate(v),
    },
  ];

  return (
    <div>
      <PageHeader
        serviceId="logs"
        icon={<ScrollText className="h-6 w-6 text-textSecondary" />}
        title="CloudWatch Logs"
        count={isLoading ? undefined : rows.length}
        description="Log groups collect log streams emitted by your services."
        actions={
          <Button variant="icon" onClick={() => refetch()} title="Refresh">
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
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
            getRowId={(row) => row.logGroupName ?? ""}
            emptyState={
              <EmptyState
                icon={<ScrollText className="h-8 w-8" />}
                title="No log groups"
                description="Log groups appear here once a service emits logs."
              />
            }
          />
        )}
      </Card>
    </div>
  );
}

export default LogGroupListPage;
