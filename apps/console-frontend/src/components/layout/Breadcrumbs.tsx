import { Link, useLocation, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { getService, getResource } from "@/registry";

interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs() {
  const { serviceId, resourceType, id } = useParams();
  const location = useLocation();
  const isNew = location.pathname.endsWith("/new");

  const crumbs: Crumb[] = [{ label: "CloudNest", to: "/" }];

  if (serviceId) {
    const svc = getService(serviceId);
    crumbs.push({
      label: svc?.name ?? serviceId,
      to: `/services/${serviceId}`,
    });
    if (resourceType) {
      const res = getResource(serviceId, resourceType);
      crumbs.push({
        label: res?.label ?? resourceType,
        to: `/services/${serviceId}/${resourceType}`,
      });
      if (isNew) {
        crumbs.push({ label: `Create ${res?.labelSingular ?? "resource"}` });
      } else if (id) {
        crumbs.push({ label: decodeURIComponent(id) });
      }
    }
  }

  return (
    <nav className="flex items-center gap-1.5 text-[12px] text-textMuted">
      {crumbs.map((crumb, i) => {
        const last = i === crumbs.length - 1;
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3 w-3 opacity-60" />}
            {crumb.to && !last ? (
              <Link to={crumb.to} className="text-link hover:underline">
                {crumb.label}
              </Link>
            ) : (
              <span className="max-w-[40ch] truncate text-text">
                {crumb.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
