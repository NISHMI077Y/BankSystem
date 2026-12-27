import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type {
  FraudReviewStatus,
  FraudRiskLevel,
  FraudTransactionStatus,
} from "@/types/fraud.types";

const RISK_VARIANTS: Record<
  FraudRiskLevel,
  "success" | "warning" | "destructive"
> = {
  low: "success",
  medium: "warning",
  high: "destructive",
  critical: "destructive",
};

const RISK_LABELS: Record<FraudRiskLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const REVIEW_VARIANTS: Record<
  FraudReviewStatus,
  "success" | "warning" | "destructive" | "secondary"
> = {
  open: "warning",
  reviewed: "success",
  escalated: "destructive",
  dismissed: "secondary",
};

const REVIEW_LABELS: Record<FraudReviewStatus, string> = {
  open: "Open",
  reviewed: "Reviewed",
  escalated: "Escalated",
  dismissed: "Dismissed",
};

const TRANSACTION_VARIANTS: Record<
  FraudTransactionStatus,
  "success" | "warning" | "destructive"
> = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
};

export function FraudRiskBadge({ level }: { level: FraudRiskLevel }) {
  const needsWarning = level === "high" || level === "critical";
  return (
    <Badge variant={RISK_VARIANTS[level]} className="gap-1">
      {needsWarning && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
      {RISK_LABELS[level]} risk
    </Badge>
  );
}

export function ReviewStatusBadge({ status }: { status: FraudReviewStatus }) {
  return (
    <Badge variant={REVIEW_VARIANTS[status]}>{REVIEW_LABELS[status]}</Badge>
  );
}

export function TransactionStatusBadge({
  status,
}: {
  status: FraudTransactionStatus;
}) {
  return (
    <Badge variant={TRANSACTION_VARIANTS[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}
