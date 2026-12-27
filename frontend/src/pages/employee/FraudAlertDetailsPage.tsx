import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { FraudCustomerCard } from "@/components/fraud/FraudCustomerCard";
import { FraudDisclaimer } from "@/components/fraud/FraudDisclaimer";
import { FraudReviewActions } from "@/components/fraud/FraudReviewActions";
import { ReviewStatusBadge } from "@/components/fraud/FraudBadges";
import { InvestigationNotes } from "@/components/fraud/InvestigationNotes";
import { RiskScore } from "@/components/fraud/RiskScore";
import { SuspiciousTransactionTable } from "@/components/fraud/SuspiciousTransactionTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { fraudService } from "@/services/fraud.service";
import type { FraudAction } from "@/types/fraud.types";

function FraudDetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading fraud investigation" className="space-y-6">
      <Skeleton className="h-12 w-80" />
      <Skeleton className="h-16" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

/** Fictional alert investigation — /employee/fraud/:alertId. */
export default function FraudAlertDetailsPage() {
  const { alertId = "" } = useParams<{ alertId: string }>();
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const alertQuery = useQuery({
    queryKey: ["fraud", "alert", alertId],
    queryFn: () => fraudService.fetchAlert(alertId),
    enabled: Boolean(alertId),
    retry: false,
  });

  function updateCachedAlert(updated: typeof alertQuery.data) {
    if (!updated) return;
    queryClient.setQueryData(["fraud", "alert", updated.alert.id], updated);
    void queryClient.invalidateQueries({ queryKey: ["fraud", "alerts"] });
  }

  const reviewMutation = useMutation({
    mutationFn: (action: FraudAction) =>
      fraudService.reviewAlert({ alertId, action }),
    onSuccess: (updated) => {
      setActionError(null);
      setFeedback(`Alert ${updated.alert.id} ${updated.alert.status} by mock action.`);
      updateCachedAlert(updated);
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(error instanceof Error ? error.message : "Unable to save the review.");
    },
  });

  const noteMutation = useMutation({
    mutationFn: (body: string) =>
      fraudService.addNote({ alertId, body }),
    onSuccess: (updated) => {
      setActionError(null);
      setFeedback("Investigation note added to the mock alert.");
      updateCachedAlert(updated);
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(error instanceof Error ? error.message : "Unable to add the note.");
    },
  });

  function handleAction(action: FraudAction) {
    setFeedback(null);
    setActionError(null);
    reviewMutation.mutate(action);
  }

  async function handleAddNote(body: string): Promise<boolean> {
    setFeedback(null);
    setActionError(null);
    try {
      await noteMutation.mutateAsync(body);
      return true;
    } catch {
      return false;
    }
  }

  if (alertQuery.isPending) return <FraudDetailsSkeleton />;
  if (alertQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load fraud investigation"
        message={
          alertQuery.error instanceof Error
            ? alertQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void alertQuery.refetch()}
        retrying={alertQuery.isFetching}
      />
    );
  }

  const record = alertQuery.data;
  if (!record) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={ShieldAlert}
            title="Fraud alert not found"
            description="This fictional alert ID does not exist in the fraud demo dataset."
            action={
              <Button asChild>
                <Link to="/employee/fraud">Back to fraud alerts</Link>
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  const { alert, customer } = record;
  const actionPending = reviewMutation.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: "/employee/fraud", label: "Back to fraud alerts" }}
        title={`Fraud alert ${alert.id}`}
        description={`Fictional investigation for ${customer.name} · ${alert.id}`}
        badge={<ReviewStatusBadge status={alert.status} />}
      />

      <FraudDisclaimer />

      {feedback && (
        <p
          role="status"
          className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm font-medium text-success"
        >
          {feedback}
        </p>
      )}
      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {actionError}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold">Alert reason & risk</h2>
                <Badge variant="secondary">Supplied by mock data</Badge>
              </div>
              <div className="mt-5 flex items-start gap-2">
                {alert.riskLevel === "high" || alert.riskLevel === "critical" ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                )}
                <p className="text-sm leading-relaxed">{alert.reason}</p>
              </div>
              <div className="mt-6 max-w-md">
                <RiskScore score={alert.riskScore} level={alert.riskLevel} />
              </div>
              <dl className="mt-6 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Alert created</dt>
                  <dd className="mt-1">{formatDate(alert.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Review status</dt>
                  <dd className="mt-1">
                    <ReviewStatusBadge status={alert.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Reviewed at</dt>
                  <dd className="mt-1">{alert.reviewedAt ? formatDate(alert.reviewedAt) : "Not reviewed"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Reviewed by</dt>
                  <dd className="mt-1">{alert.reviewedBy ?? "—"}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="border-b px-5 py-4">
                <h2 className="text-base font-semibold">Transaction details</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fictional suspicious transactions · LKR amounts
                </p>
              </div>
              <SuspiciousTransactionTable records={[record]} showAlert={false} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="mb-5 text-base font-semibold">Investigation notes</h2>
              <InvestigationNotes
                notes={alert.investigationNotes}
                onAddNote={handleAddNote}
                isSaving={noteMutation.isPending}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <FraudCustomerCard customer={customer} />

          <Card>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Review actions</h2>
                <ReviewStatusBadge status={alert.status} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                These controls simulate an employee workflow and do not contact a bank or make a real decision.
              </p>
              <div className="mt-5">
                <FraudReviewActions
                  status={alert.status}
                  onAction={handleAction}
                  isPending={actionPending}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
