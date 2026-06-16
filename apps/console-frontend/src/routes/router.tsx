import { createBrowserRouter } from "react-router-dom";
import App from "@/App";
import DashboardPage from "@/pages/DashboardPage";
import ServiceHomePage from "@/pages/ServiceHomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ResolvedListPage, ResolvedDetailPage } from "./ResolvedPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "services/:serviceId", element: <ServiceHomePage /> },
      {
        path: "services/:serviceId/:resourceType",
        element: <ResolvedListPage />,
      },
      {
        path: "services/:serviceId/:resourceType/:id",
        element: <ResolvedDetailPage />,
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
