import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";
import { getService, getResource } from "@/registry";
import { normalizeList, rowId } from "@/registry/normalize";
import {
  useResourceList,
  useCreateResource,
  useDeleteResource,
} from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { DataTable, type TableColumn } from "@/components/data/DataTable";
import { ErrorState } from "@/components/data/ErrorState";
import { EmptyState } from "@/components/data/EmptyState";
import { JsonCreateDialog } from "@/components/data/JsonCreateDialog";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Button } from "@/components/ui/Button";
import { serviceIcon } from "@/theme/icons";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function GenericResourceListPage() {
  const { serviceId = "", resourceType = "" } = useParams();
  const service = getService(serviceId);
  const resource = getResource(serviceId, resourceType);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useResourceList(serviceId, resourceType, Boolean(resource));
  const create = useCreateResource(serviceId, resourceType, {
    label: resource?.labelSingular,
    onSuccess: () => setCreateOpen(false),
  });
  const del = useDeleteResource(serviceId, resourceType, {
    label: resource?.labelSingular,
  });

  const rows = useMemo(
    () => (resource ? normalizeList(resource, data) : []),
    [resource, data],
  );

  const columns = useMemo<TableColumn<Record<string, unknown>>[]>(() => {
    if (!resource) return [];
    return resource.columns.map((col, i) => ({
      key: col.key,
      header: col.header,
      mono: col.mono,
      width: col.width,
      render: col.render
        ? (value, row) => col.render!(value, row)
        : undefined,
      linkTo:
        i === 0
          ? (row) =>
              `/services/${serviceId}/${resourceType}/${encodeURIComponent(
                rowId(resource, row),
              )}`
          : undefined,
    }));
  }, [resource, serviceId, resourceType]);

  if (!service || !resource) return <NotFoundPage />;

  const Icon = serviceIcon(serviceId);
  const canCreate = Boolean(resource.createTemplate);

  return (
    <div>
      <PageHeader serviceId={serviceId}
        icon={<Icon className="h-6 w-6 text-textSecondary" />}
        title={resource.label}
        count={isLoading ? undefined : rows.length}
        description={resource.description ?? service.description}
        actions={
          <>
            <Button
              variant="icon"
              onClick={() => refetch()}
              aria-label="Refresh"
              title="Refresh"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
            {canCreate && (
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" /> Create {resource.labelSingular}
              </Button>
            )}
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
                icon={<Icon className="h-8 w-8" />}
                title={`No ${resource.label.toLowerCase()}`}
                description={`No ${resource.labelSingular.toLowerCase()} found in this region.`}
                action={
                  canCreate ? (
                    <Button
                      variant="primary"
                      onClick={() => setCreateOpen(true)}
                    >
                      <Plus className="h-4 w-4" /> Create {resource.labelSingular}
                    </Button>
                  ) : undefined
                }
              />
            }
            rowActions={(row) => (
              <ConfirmDeleteButton
                iconOnly
                label={`Delete ${resource.labelSingular}`}
                title={`Delete ${resource.labelSingular}?`}
                description={
                  <>
                    Delete{" "}
                    <span className="font-mono">{rowId(resource, row)}</span>?
                    This cannot be undone.
                  </>
                }
                loading={del.isPending}
                onConfirm={() => del.mutate(rowId(resource, row))}
              />
            )}
          />
        )}
      </Card>

      {canCreate && (
        <JsonCreateDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          title={`Create ${resource.labelSingular}`}
          template={resource.createTemplate}
          submitting={create.isPending}
          onSubmit={(body) => create.mutate(body)}
        />
      )}
    </div>
  );
}
