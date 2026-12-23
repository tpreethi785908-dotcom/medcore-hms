import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends ComponentProps<"input"> {
  invalid?: boolean;
}

export function Input({
  className,
  type = "text",
  invalid = false,
  ...props
}: InputProps) {
  return (
    <input
      {...props}
      type={type}
      aria-invalid={invalid || props["aria-invalid"]}
      className={cn(
        "flex h-11 w-full min-w-0 rounded-control border border-border bg-surface px-4 py-2 text-sm text-foreground outline-none transition-colors",
        "placeholder:text-muted-foreground",
        "focus:border-primary focus:ring-2 focus:ring-primary/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        invalid &&
          "border-red-600 focus:border-red-600 focus:ring-red-600/20",
        className
      )}
    />
  );
}
