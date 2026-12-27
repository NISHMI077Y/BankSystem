import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type {
  CustomerVerification,
  VerificationDecision,
} from "@/types/employee.types";
import { VerificationStatusBadge } from "./EmployeeBadges";

interface VerificationCardProps {
  verification: CustomerVerification;
  reviewing: boolean;
  onReview: (
    verificationId: string,
    decision: VerificationDecision,
  ) => void;
}

/** One verification request with mock approve/reject actions for open items. */
export function VerificationCard({
  verification,
  reviewing,
  onReview,
}: VerificationCardProps) {
  const isOpen =
    verification.status === "pending" || verification.status === "in_review";

  return (
    <Card data-verification-id={verification.id} className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/employee/customers/${verification.customerId}`}
            className="text-sm font-semibold text-foreground hover:text-primary"
          >
            {verification.customerName}
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">
            {verification.documentType} · Submitted {formatDate(verification.submittedAt)}
          </p>
        </div>
        <VerificationStatusBadge status={verification.status} />
      </div>

      <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        {verification.note}
      </p>

      <div className="mt-3 text-[11px] text-muted-foreground">
        {verification.reviewer ? (
          <p>
            Reviewed by {verification.reviewer}
            {verification.reviewedAt
              ? ` · ${formatDate(verification.reviewedAt)}`
              : ""}
          </p>
        ) : (
          <p>Awaiting an employee review decision.</p>
        )}
      </div>

      {isOpen && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            size="sm"
            disabled={reviewing}
            aria-label={`Approve ${verification.customerName} verification`}
            onClick={() => onReview(verification.id, "approved")}
            className="flex-1"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Approve
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={reviewing}
            aria-label={`Reject ${verification.customerName} verification`}
            onClick={() => onReview(verification.id, "rejected")}
            className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Reject
          </Button>
        </div>
      )}
    </Card>
  );
}
