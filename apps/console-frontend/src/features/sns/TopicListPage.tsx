import { useMemo, useState } from "react";
import { Plus, RefreshCw, Bell } from "lucide-react";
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
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { lastSegment, shortArn } from "@/lib/format";

interface TopicRow {
  TopicArn: string;
  [key: string]: unknown;
}

export function TopicListPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");

  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList<{ Topics?: TopicRow[] }>("sns", "topics");
  const create = useCreateResource("sns", "topics", {
    label: "Topic",
    onSuccess: () => {
      setCreateOpen(false);
      setName("");
    },
  });
  const del = useDeleteResource("sns", "topics", { label: "Topic" });

  const rows = useMemo(() => data?.Topics ?? [], [data]);

  const columns: TableColumn<TopicRow>[] = [
    {
      key: "TopicArn",
      header: "Name",
      render: (v) => lastSegment(v, ":"),
      linkTo: (row) =>
        `/services/sns/topics/${encodeURIComponent(row.TopicArn)}`,
    },
    {
      key: "TopicArn",
      header: "ARN",
      mono: true,
      render: (v) => shortArn(v),
    },
  ];

  return (
    <div>
      <PageHeader serviceId="sns"
        icon={<Bell className="h-6 w-6 text-textSecondary" />}
        title="Topics"
        count={isLoading ? undefined : rows.length}
        description="SNS topics fan out messages to multiple subscribers."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create topic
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
                icon={<Bell className="h-8 w-8" />}
                title="No topics"
                description="Create an SNS topic to publish notifications."
                action={
                  <Button variant="primary" onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" /> Create topic
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label="Delete topic"
                title="Delete topic?"
                description={<>Delete {lastSegment(row.TopicArn, ":")}?</>}
                loading={del.isPending}
                onConfirm={() => del.mutate(row.TopicArn)}
              />
            )}
          />
        )}
      </Card>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create topic"
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              loading={create.isPending}
              disabled={!name.trim()}
              onClick={() => create.mutate({ Name: name.trim() })}
            >
              Create topic
            </Button>
          </>
        }
      >
        <Label htmlFor="topic-name">Topic name</Label>
        <Input
          id="topic-name"
          autoFocus
          value={name}
          placeholder="my-topic"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && name.trim())
              create.mutate({ Name: name.trim() });
          }}
        />
      </Dialog>
    </div>
  );
}

export default TopicListPage;
