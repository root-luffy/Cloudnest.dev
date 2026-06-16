import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronRight, Info } from "lucide-react";
import { getService } from "@/registry";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { serviceIcon } from "@/theme/icons";
import { useHealth, isServiceAvailable } from "@/hooks/useHealth";
import { Badge } from "@/components/ui/Badge";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function ServiceHomePage() {
  const { serviceId = "" } = useParams();
  const service = getService(serviceId);
  const { data: health } = useHealth();

  if (!service) return <NotFoundPage />;

  if (service.resources.length === 1 && !service.infoOnly) {
    return (
      <Navigate
        to={`/services/${service.id}/${service.resources[0].type}`}
        replace
      />
    );
  }

  const Icon = serviceIcon(serviceId);
  const available = isServiceAvailable(health?.services?.[serviceId]);

  return (
    <div>
      <PageHeader serviceId={serviceId}
        icon={<Icon className="h-6 w-6 text-textSecondary" />}
        title={service.name}
        description={service.description}
        actions={
          <Badge tone={available ? "success" : "neutral"}>
            {available ? "Available" : "Idle"}
          </Badge>
        }
      />

      {service.infoOnly || service.resources.length === 0 ? (
        <Card className="p-6">
          <div className="flex items-start gap-3 text-textSecondary">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-info" />
            <div>
              <p className="text-[14px] font-bold text-text">
                Informational service
              </p>
              <p className="mt-1 max-w-xl text-[13px] text-textMuted">
                {service.name} does not expose manageable resources in this
                console. It is included so you can confirm its availability in
                your LocalStack backend.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {service.resources.map((res) => (
            <Link
              key={res.type}
              to={`/services/${service.id}/${res.type}`}
              className="group flex items-center justify-between rounded border border-border bg-surface p-4 hover:border-borderStrong hover:bg-surface2"
            >
              <div>
                <div className="text-[15px] font-bold text-text group-hover:text-link">
                  {res.label}
                </div>
                <p className="mt-0.5 text-[12px] text-textMuted">
                  {res.description ?? `Manage ${res.label.toLowerCase()}`}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-textMuted group-hover:text-link" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default ServiceHomePage;
