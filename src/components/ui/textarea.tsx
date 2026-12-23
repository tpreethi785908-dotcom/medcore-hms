import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends ComponentProps<"textarea"> {
  invalid?: boolean;
}

export function Textarea({
  className,
  invalid = false,
  rows = 4,
  ...props
}: TextareaProps) {
  return (
    <textarea
      {...props}
      rows={rows}
      aria-invalid={invalid || props["aria-invalid"]}
      className={cn(
        "min-h-24 w-full resize-y rounded-control border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors",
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
