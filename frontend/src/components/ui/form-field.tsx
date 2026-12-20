import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  /** Validation error message (renders as an alert). */
  error?: string;
  /** Small right-aligned hint (e.g. remaining characters). */
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Reusable form field wrapper: label + control + hint + inline error.
 * Keeps validation messaging consistent across all forms.
 */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required = false,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={htmlFor}>
          {label}
          {required && (
            <span className="ml-0.5 text-destructive" aria-hidden="true">
              *
            </span>
          )}
        </Label>
        {hint && (
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
