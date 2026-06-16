import { useNavigate, useParams } from "react-router-dom";
import { getService, getResource } from "@/registry";
import { useResourceItem, useDeleteResource } from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { JsonViewer } from "@/components/data/JsonViewer";
import { ErrorState } from "@/components/data/ErrorState";
import { Skeleton } from "@/components/data/Skeleton";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { serviceIcon } from "@/theme/icons";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function GenericResourceDetailPage() {
  const { serviceId = "", resourceType = "", id = "" } = useParams();
  const navigate = useNavigate();
  const service = getService(serviceId);
  const resource = getResource(serviceId, resourceType);
  const decodedId = decodeURIComponent(id);

  const { data, isLoading, isError, error, refetch } = useResourceItem(
    serviceId,
    resourceType,
    decodedId,
  );
  const del = useDeleteResource(serviceId, resourceType, {
    label: resource?.labelSingular,
    onSuccess: () => navigate(`/services/${serviceId}/${resourceType}`),
  });

  if (!service || !resource) return <NotFoundPage />;

  const Icon = serviceIcon(serviceId);

  return (
    <div>
      <PageHeader serviceId={serviceId}
        icon={<Icon className="h-6 w-6 text-textSecondary" />}
        title={decodedId}
        description={resource.labelSingular}
        actions={
          <ConfirmDeleteButton
            label={`Delete ${resource.labelSingular}`}
            title={`Delete ${resource.labelSingular}?`}
            description={
              <>
                Delete <span className="font-mono">{decodedId}</span>? This
                cannot be undone.
              </>
            }
            loading={del.isPending}
            onConfirm={() => del.mutate(decodedId)}
          />
        }
      />

      <Card className="p-4">
        {isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <>
            <h3 className="mb-2 text-[14px] font-bold text-text">
              Resource details
            </h3>
            <JsonViewer data={data} />
          </>
        )}
      </Card>
    </div>
  );
}
