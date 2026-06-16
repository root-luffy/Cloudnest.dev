import { useParams } from "react-router-dom";
import { resolvePage } from "./resolvePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { getResource } from "@/registry";

export function ResolvedListPage() {
  const { serviceId = "", resourceType = "" } = useParams();
  if (!getResource(serviceId, resourceType)) return <NotFoundPage />;
  const Page = resolvePage(serviceId, resourceType, "list");
  return <Page />;
}

export function ResolvedDetailPage() {
  const { serviceId = "", resourceType = "" } = useParams();
  if (!getResource(serviceId, resourceType)) return <NotFoundPage />;
  const Page = resolvePage(serviceId, resourceType, "detail");
  return <Page />;
}
