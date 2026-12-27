import { ArrowUpRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FraudAction, FraudReviewStatus } from "@/types/fraud.types";

interface FraudReviewActionsProps {
  status: FraudReviewStatus;
  onAction: (action: FraudAction) => void;
  isPending?: boolean;
}

/** Mock review actions; no real fraud or account decision is performed. */
export function FraudReviewActions({
  status,
  onAction,
  isPending = false,
}: FraudReviewActionsProps) {
  const canAct = status === "open" || status === "escalated";

  if (!canAct) {
    return (
      <p className="text-xs leading-relaxed text-muted-foreground">
        This alert is {status}. Mock review actions are no longer available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          data-fraud-action="reviewed"
          onClick={() => onAction("reviewed")}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          Mark as reviewed
        </Button>
        {status !== "escalated" && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isPending}
            data-fraud-action="escalated"
            onClick={() => onAction("escalated")}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            Escalate
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          data-fraud-action="dismissed"
          onClick={() => onAction("dismissed")}
          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Dismiss
        </Button>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Mock actions only — no real account, customer, or fraud decision is made.
      </p>
    </div>
  );
}
