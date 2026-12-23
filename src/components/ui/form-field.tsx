import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label: string;
  children: ReactNode;
  required?: boolean;
  description?: string;
  error?: string;
  className?: string;
}

export function FormField({
  id,
  label,
  children,
  required = false,
  description,
  error,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} requiredMark={required}>
        {label}
      </Label>

      {children}

      {description && (
        <p
          id={`${id}-description`}
          className="text-xs text-muted-foreground"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
