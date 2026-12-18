import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Styled native <select> — accessible without extra dependencies.
 * Matches the Input component's height, border and focus styles.
 */
function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full appearance-none rounded-md border border-input bg-card px-3.5 py-2 text-sm text-foreground shadow-xs transition-[color,border-color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
