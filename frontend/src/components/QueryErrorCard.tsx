import { AlertCircle, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface QueryErrorCardProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/** Shared error card for failed data fetches, with an optional retry. */
export function QueryErrorCard({
  title = "Something went wrong",
  message,
  onRetry,
  retrying = false,
}: QueryErrorCardProps) {
  return (
    <Card className="p-6">
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <span
          className="rounded-full bg-destructive/10 p-4 text-destructive"
          aria-hidden="true"
        >
          <AlertCircle className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
        </div>
        {onRetry && (
          <Button onClick={onRetry} disabled={retrying}>
            {retrying ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Retrying…
              </>
            ) : (
              <>
                <RotateCw aria-hidden="true" />
                Try again
              </>
            )}
          </Button>
        )}
      </div>
    </Card>
  );
}
