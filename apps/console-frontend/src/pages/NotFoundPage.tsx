import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Compass className="mb-4 h-10 w-10 text-textDisabled" />
      <h1 className="text-[28px] font-light text-text">Page not found</h1>
      <p className="mt-2 max-w-md text-[14px] text-textMuted">
        The resource or service you are looking for does not exist in CloudNest
        Console.
      </p>
      <Link to="/" className="mt-5">
        <Button variant="primary">Back to Dashboard</Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
