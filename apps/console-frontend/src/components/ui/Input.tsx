import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-8 w-full rounded-md border border-borderStrong bg-surface px-2.5 text-[14px] text-text placeholder:text-textMuted transition-colors",
        "focus:border-accent focus-visible:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-md border border-borderStrong bg-surface px-2.5 py-1.5 font-mono text-[13px] text-text placeholder:text-textMuted transition-colors",
      "focus:border-accent focus-visible:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({
  children,
  htmlFor,
  className,
}: {
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("mb-1 block text-[13px] font-bold text-text", className)}
    >
      {children}
    </label>
  );
}
