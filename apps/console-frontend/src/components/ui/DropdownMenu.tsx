import * as Radix from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface MenuItem {
  label: ReactNode;
  onSelect: () => void;
  icon?: ReactNode;
  destructive?: boolean;
  selected?: boolean;
}

export function DropdownMenu({
  trigger,
  items,
  align = "end",
}: {
  trigger: ReactNode;
  items: MenuItem[];
  align?: "start" | "center" | "end";
}) {
  return (
    <Radix.Root>
      <Radix.Trigger asChild>{trigger}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          align={align}
          sideOffset={4}
          className="z-50 min-w-[180px] overflow-hidden rounded border border-border bg-surface py-1 shadow-lg"
        >
          {items.map((item, i) => (
            <Radix.Item
              key={i}
              onSelect={item.onSelect}
              className={cn(
                "flex cursor-pointer items-center gap-2 px-3 py-1.5 text-[14px] outline-none",
                "data-[highlighted]:bg-surface3",
                item.destructive ? "text-error" : "text-text",
                item.selected && "font-bold",
              )}
            >
              {item.icon}
              {item.label}
            </Radix.Item>
          ))}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
