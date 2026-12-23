import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends ComponentProps<"label"> {
  requiredMark?: boolean;
}

export function Label({
  className,
  children,
  requiredMark = false,
  ...props
}: LabelProps) {
  return (
    <label
      className={cn(
        "block text-sm font-semibold text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {requiredMark && (
        <span className="ml-1 text-red-600" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
