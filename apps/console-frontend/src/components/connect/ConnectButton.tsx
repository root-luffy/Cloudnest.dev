import { useState } from "react";
import { Plug } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConnectPanel } from "./ConnectPanel";

export function ConnectButton({ serviceId }: { serviceId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="normal" onClick={() => setOpen(true)}>
        <Plug className="h-4 w-4" /> Connect
      </Button>
      <ConnectPanel
        serviceId={serviceId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
