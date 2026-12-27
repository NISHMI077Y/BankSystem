import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { FraudAlertRecord } from "@/types/fraud.types";
import { ReviewStatusBadge } from "./FraudBadges";
import { RiskScore } from "./RiskScore";

/** Reusable alert summary for the fraud overview. */
export function FraudAlertCard({ record }: { record: FraudAlertRecord }) {
  const { alert, customer } = record;
  const needsWarning = alert.riskLevel === "high" || alert.riskLevel === "critical";

  return (
    <Card
      data-fraud-alert={alert.id}
      className={cn(needsWarning && "border-warning/50")}
    >
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/employee/fraud/${alert.id}`}
              className="text-sm font-semibold text-foreground hover:text-primary"
            >
              {alert.id}
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">
              {customer.name} · {customer.id}
            </p>
          </div>
          <ReviewStatusBadge status={alert.status} />
        </div>

        <div className="mt-4">
          <RiskScore score={alert.riskScore} level={alert.riskLevel} compact />
        </div>

        <div className="mt-4 flex items-start gap-2">
          {needsWarning && (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Reason: </span>
            {alert.reason}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <span className="text-xs text-muted-foreground">
            {alert.transactions.length} suspicious transaction{alert.transactions.length === 1 ? "" : "s"}
          </span>
          <Link
            to={`/employee/fraud/${alert.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Investigate
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
