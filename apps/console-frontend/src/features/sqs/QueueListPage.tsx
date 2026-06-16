import { useMemo, useState } from "react";
import { Plus, RefreshCw, MessageSquare } from "lucide-react";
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
import { lastSegment } from "@/lib/format";

interface QueueRow {
  QueueUrl: string;
  [key: string]: unknown;
}

export function QueueListPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");

  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList<{ QueueUrls?: string[] }>("sqs", "queues");
  const create = useCreateResource("sqs", "queues", {
    label: "Queue",
    onSuccess: () => {
      setCreateOpen(false);
      setName("");
    },
  });
  const del = useDeleteResource("sqs", "queues", { label: "Queue" });

  const rows = useMemo<QueueRow[]>(
    () => (data?.QueueUrls ?? []).map((u) => ({ QueueUrl: u })),
    [data],
  );

  const columns: TableColumn<QueueRow>[] = [
    {
      key: "QueueUrl",
      header: "Name",
      render: (v) => lastSegment(v),
      linkTo: (row) =>
        `/services/sqs/queues/${encodeURIComponent(row.QueueUrl)}`,
    },
    { key: "QueueUrl", header: "URL", mono: true },
  ];

  return (
    <div>
      <PageHeader serviceId="sqs"
        icon={<MessageSquare className="h-6 w-6 text-textSecondary" />}
        title="Queues"
        count={isLoading ? undefined : rows.length}
        description="SQS queues buffer messages between producers and consumers."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create queue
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
                icon={<MessageSquare className="h-8 w-8" />}
                title="No queues"
                description="Create a queue to start sending messages."
                action={
                  <Button variant="primary" onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" /> Create queue
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label="Delete queue"
                title="Delete queue?"
                description={
                  <>Delete {lastSegment(row.QueueUrl)}? This cannot be undone.</>
                }
                loading={del.isPending}
                onConfirm={() => del.mutate(row.QueueUrl)}
              />
            )}
          />
        )}
      </Card>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create queue"
        description="Standard queue. Append .fifo for a FIFO queue."
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              loading={create.isPending}
              disabled={!name.trim()}
              onClick={() => create.mutate({ QueueName: name.trim() })}
            >
              Create queue
            </Button>
          </>
        }
      >
        <Label htmlFor="queue-name">Queue name</Label>
        <Input
          id="queue-name"
          autoFocus
          value={name}
          placeholder="my-queue"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && name.trim())
              create.mutate({ QueueName: name.trim() });
          }}
        />
      </Dialog>
    </div>
  );
}

export default QueueListPage;
