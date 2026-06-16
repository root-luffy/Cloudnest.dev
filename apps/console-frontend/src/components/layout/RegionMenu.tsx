import { Check, ChevronDown, Globe } from "lucide-react";
import { useUIStore, AWS_REGIONS } from "@/store/ui";
import { DropdownMenu } from "@/components/ui/DropdownMenu";

export function RegionMenu() {
  const region = useUIStore((s) => s.region);
  const setRegion = useUIStore((s) => s.setRegion);

  return (
    <DropdownMenu
      align="end"
      trigger={
        <button className="flex h-8 items-center gap-1.5 rounded px-2.5 text-[13px] text-white/85 hover:bg-topbarHover">
          <Globe className="h-4 w-4" />
          <span className="hidden md:inline">{region}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
      }
      items={AWS_REGIONS.map((r) => ({
        label: (
          <span className="flex items-center gap-2">
            {r === region ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <span className="w-3.5" />
            )}
            {r}
          </span>
        ),
        selected: r === region,
        onSelect: () => setRegion(r),
      }))}
    />
  );
}
