import { useMemo, useState } from "react";
import { Plus, RefreshCw, HardDrive } from "lucide-react";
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
import { formatDate } from "@/lib/format";

interface Bucket {
  Name: string;
  CreationDate?: string;
  [key: string]: unknown;
}

export function BucketListPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");

  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList<{ Buckets?: Bucket[] }>("s3", "buckets");
  const create = useCreateResource("s3", "buckets", {
    label: "Bucket",
    onSuccess: () => {
      setCreateOpen(false);
      setName("");
    },
  });
  const del = useDeleteResource("s3", "buckets", { label: "Bucket" });

  const rows = useMemo(() => data?.Buckets ?? [], [data]);

  const columns: TableColumn<Bucket>[] = [
    {
      key: "Name",
      header: "Name",
      linkTo: (row) => `/services/s3/buckets/${encodeURIComponent(row.Name)}`,
    },
    {
      key: "CreationDate",
      header: "Creation date",
      render: (v) => formatDate(v),
    },
  ];

  return (
    <div>
      <PageHeader serviceId="s3"
        icon={<HardDrive className="h-6 w-6 text-textSecondary" />}
        title="Buckets"
        count={isLoading ? undefined : rows.length}
        description="Amazon S3 buckets store objects as a flat namespace."
        actions={
          <>
            <Button variant="icon" onClick={() => refetch()} title="Refresh">
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create bucket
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
                icon={<HardDrive className="h-8 w-8" />}
                title="No buckets"
                description="Create your first S3 bucket to start storing objects."
                action={
                  <Button variant="primary" onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" /> Create bucket
                  </Button>
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label="Delete bucket"
                title="Delete bucket?"
                description={
                  <>
                    Delete <span className="font-mono">{row.Name}</span>? The
                    bucket must be empty.
                  </>
                }
                loading={del.isPending}
                onConfirm={() => del.mutate(row.Name)}
              />
            )}
          />
        )}
      </Card>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create bucket"
        description="Bucket names must be globally unique and DNS-compliant."
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              loading={create.isPending}
              disabled={!name.trim()}
              onClick={() => create.mutate({ Bucket: name.trim() })}
            >
              Create bucket
            </Button>
          </>
        }
      >
        <Label htmlFor="bucket-name">Bucket name</Label>
        <Input
          id="bucket-name"
          value={name}
          autoFocus
          placeholder="my-bucket"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && name.trim())
              create.mutate({ Bucket: name.trim() });
          }}
        />
      </Dialog>
    </div>
  );
}

export default BucketListPage;
