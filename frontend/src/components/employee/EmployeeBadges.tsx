import { Badge } from "@/components/ui/badge";
import type {
  CustomerStatus,
  RiskLevel,
  VerificationStatus,
} from "@/types/employee.types";

const CUSTOMER_VARIANTS: Record<
  CustomerStatus,
  "success" | "warning" | "destructive"
> = {
  active: "success",
  pending: "warning",
  suspended: "destructive",
};

const VERIFICATION_VARIANTS: Record<
  VerificationStatus,
  "success" | "warning" | "destructive" | "secondary"
> = {
  pending: "warning",
  in_review: "secondary",
  approved: "success",
  rejected: "destructive",
};

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  pending: "Pending",
  in_review: "In review",
  approved: "Approved",
  rejected: "Rejected",
};

const RISK_VARIANTS: Record<RiskLevel, "success" | "warning" | "destructive"> = {
  low: "success",
  medium: "warning",
  high: "destructive",
};

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <Badge variant={CUSTOMER_VARIANTS[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

export function VerificationStatusBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  return <Badge variant={VERIFICATION_VARIANTS[status]}>{VERIFICATION_LABELS[status]}</Badge>;
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <Badge variant={RISK_VARIANTS[risk]}>
      {risk.charAt(0).toUpperCase() + risk.slice(1)} risk
    </Badge>
  );
}
