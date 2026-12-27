import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { VerificationCard } from "@/components/employee/VerificationCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchEmployeeVerifications,
  reviewVerification,
} from "@/services/employee.service";
import type {
  ReviewVerificationInput,
  VerificationDecision,
} from "@/types/employee.types";

type QueueFilter = "all" | "open" | "approved" | "rejected";

function VerificationsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading verification queue" className="space-y-5">
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-12" />
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-56" />
        ))}
      </div>
    </div>
  );
}

/** Customer verification queue — /employee/verifications. */
export default function EmployeeVerificationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const verificationsQuery = useQuery({
    queryKey: ["employee", "verifications"],
    queryFn: fetchEmployeeVerifications,
    retry: false,
  });

  const reviewMutation = useMutation({
    mutationFn: (input: ReviewVerificationInput) => reviewVerification(input),
    onSuccess: (updated) => {
      setActionError(null);
      setFeedback(
        `Verification ${updated.status} for ${updated.customerName}. Mock action complete.`,
      );
      void queryClient.invalidateQueries({ queryKey: ["employee"] });
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(
        error instanceof Error ? error.message : "Unable to save the review.",
      );
    },
  });

  const verifications = verificationsQuery.data ?? [];
  const filtered = useMemo(
    () =>
      verifications.filter((verification) => {
        if (filter === "all") return true;
        if (filter === "open") {
          return (
            verification.status === "pending" ||
            verification.status === "in_review"
          );
        }
        return verification.status === filter;
      }),
    [verifications, filter],
  );

  function handleReview(
    verificationId: string,
    decision: VerificationDecision,
  ) {
    setFeedback(null);
    setActionError(null);
    reviewMutation.mutate({ verificationId, decision });
  }

  function clearFilter() {
    setFilter("all");
  }

  if (verificationsQuery.isPending) return <VerificationsSkeleton />;
  if (verificationsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load verification queue"
        message={
          verificationsQuery.error instanceof Error
            ? verificationsQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void verificationsQuery.refetch()}
        retrying={verificationsQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification queue"
        description="Review fictional customer documents and record mock approve or reject decisions."
        badge={<Badge variant="navy">Simulated</Badge>}
      />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <label
            htmlFor="verification-status-filter"
            className="mb-1 block text-xs font-medium text-muted-foreground"
          >
            Verification status
          </label>
          <NativeSelect
            id="verification-status-filter"
            aria-label="Filter verification status"
            value={filter}
            onChange={(event) => setFilter(event.target.value as QueueFilter)}
            className="w-full sm:w-52"
          >
            <option value="all">All requests</option>
            <option value="open">Open requests</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </NativeSelect>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {filtered.length} of {verifications.length} requests
        </p>
      </div>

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

      {filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ShieldCheck}
              title="No verification requests"
              description="There are no requests in this status filter."
              action={
                filter !== "all" ? (
                  <Button type="button" variant="outline" onClick={clearFilter}>
                    Show all requests
                  </Button>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {filtered.map((verification) => (
            <VerificationCard
              key={verification.id}
              verification={verification}
              reviewing={reviewMutation.isPending}
              onReview={handleReview}
            />
          ))}
        </div>
      )}
    </div>
  );
}
