import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "normal" | "link" | "danger" | "icon";
type Size = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-1.5 font-semibold rounded transition-all duration-150 active:scale-[.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary-grad text-primaryText border border-transparent shadow-sm hover:shadow-glowPrimary hover:brightness-[1.06]",
  normal:
    "bg-surface text-text border border-borderStrong hover:bg-surface3 hover:border-textMuted",
  link: "text-link hover:underline bg-transparent border border-transparent px-0",
  danger:
    "bg-surface text-error border border-error/60 hover:bg-error hover:text-white hover:shadow-soft",
  icon: "text-textSecondary hover:bg-surface3 hover:text-text border border-transparent rounded",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[13px]",
  md: "h-8 px-4 text-[14px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "normal", size = "md", loading, className, children, disabled, ...props },
    ref,
  ) => {
    const isIcon = variant === "icon";
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          base,
          variants[variant],
          isIcon ? "h-8 w-8 p-0" : variant === "link" ? "h-auto" : sizes[size],
          className,
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
