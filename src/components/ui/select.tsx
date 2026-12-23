import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends ComponentProps<"select"> {
  invalid?: boolean;
}

export function Select({
  className,
  children,
  invalid = false,
  ...props
}: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        {...props}
        aria-invalid={invalid || props["aria-invalid"]}
        className={cn(
          "h-11 w-full appearance-none rounded-control border border-border bg-surface py-2 pl-4 pr-10 text-sm text-foreground outline-none",
          "focus:border-primary focus:ring-2 focus:ring-primary/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          invalid &&
            "border-red-600 focus:border-red-600 focus:ring-red-600/20",
          className
        )}
      >
        {children}
      </select>

      <ChevronDown
        size={17}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
