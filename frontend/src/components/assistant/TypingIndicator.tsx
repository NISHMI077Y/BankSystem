import { Bot } from "lucide-react";

/** Visible loading state shown while the mock assistant service is pending. */
export function TypingIndicator() {
  return (
    <div
      role="status"
      aria-label="Assistant is typing"
      data-testid="assistant-typing"
      className="flex items-start gap-2.5"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100"
        aria-hidden="true"
      >
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3 shadow-xs">
        <span className="text-xs font-medium text-muted-foreground">
          NEXUS Assistant is typing…
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500 [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500 [animation-delay:300ms]" />
        </span>
      </div>
    </div>
  );
}
