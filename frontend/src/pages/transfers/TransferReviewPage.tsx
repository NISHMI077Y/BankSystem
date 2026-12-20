import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2, Wallet } from "lucide-react";
import { SimulatedNotice } from "@/components/transfers/SimulatedNotice";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { formatLKR } from "@/lib/format";
import {
  TRANSFER_FEES,
  TRANSFER_TYPE_DESCRIPTIONS,
  TRANSFER_TYPE_LABELS,
} from "@/mocks/transfers.mock";
import { listBeneficiariesSync } from "@/services/beneficiary.service";
import { fetchAccounts } from "@/services/accounts.service";
import {
  clearTransferDraft,
  executeTransfer,
  getTransferDraft,
} from "@/services/transfer.service";
import type { TransferDraft } from "@/types/transfer.types";

function ReviewRow({
  label,
  children,
  strong = false,
}: {
  label: string;
  children: ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={
          strong
            ? "text-right text-sm font-semibold"
            : "text-right text-sm font-medium"
        }
      >
        {children}
      </dd>
    </div>
  );
}

/** Review Transfer — /transfers/review */
export default function TransferReviewPage() {
  const navigate = useNavigate();
  const draft = getTransferDraft();
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const accountsQuery = useQuery({
    queryKey: ["accounts", "list"],
    queryFn: fetchAccounts,
    retry: false,
    staleTime: 30_000,
    enabled: Boolean(draft),
  });

  const confirmMutation = useMutation({
    mutationFn: (pendingDraft: TransferDraft) => executeTransfer(pendingDraft),
    onSuccess: (record) => {
      // replace() so Back can't return to a confirmable review screen.
      navigate(`/transfers/success/${record.transferId}`, { replace: true });
    },
    onError: (error: Error) => {
      setConfirmError(error.message);
    },
  });

  if (!draft) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Review Transfer
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Nothing is waiting for review.
          </p>
        </div>
        <div className="rounded-xl border bg-card shadow-xs">
          <EmptyState
            icon={Wallet}
            title="No transfer to review"
            description="Start a new transfer from the form to see its review summary here."
            action={
              <Button asChild>
                <Link to="/transfers">Start a transfer</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const account = accountsQuery.data?.find(
    (candidate) => candidate.id === draft.sourceAccountId,
  );
  const beneficiary = listBeneficiariesSync().find(
    (candidate) => candidate.id === draft.beneficiaryId,
  );
  const fee = TRANSFER_FEES[draft.type];
  const totalDebit = draft.amount + fee;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/transfers">
            <ArrowLeft aria-hidden="true" />
            Back to form
          </Link>
        </Button>
        <Badge variant="navy">Simulated</Badge>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Review Transfer
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Check every detail before confirming — this action is simulated.
        </p>
      </div>

      <SimulatedNotice variant="warning" />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transfer details</CardTitle>
          <CardDescription>Simulated debit instruction</CardDescription>
        </CardHeader>
        <CardContent>
          {accountsQuery.isPending ? (
            <div
              aria-busy="true"
              aria-label="Loading transfer details"
              className="space-y-3"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-10" />
              ))}
            </div>
          ) : !account || !beneficiary ? (
            <p role="alert" className="text-sm text-destructive">
              The selected account or beneficiary is no longer available.
            </p>
          ) : (
            <dl className="divide-y divide-border">
              <ReviewRow label="Source account">
                <span>
                  {account.name}
                  <span className="block text-xs font-normal text-muted-foreground tabular-nums">
                    {account.maskedNumber} · available{" "}
                    {formatLKR(account.balance)}
                  </span>
                </span>
              </ReviewRow>
              <ReviewRow label="Destination">
                <span>
                  {beneficiary.name}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {beneficiary.bankName} · {beneficiary.maskedAccount}
                  </span>
                </span>
              </ReviewRow>
              <ReviewRow label="Amount">
                <span className="tabular-nums">{formatLKR(draft.amount)}</span>
              </ReviewRow>
              <ReviewRow label="Transfer type">
                <span>
                  {TRANSFER_TYPE_LABELS[draft.type]}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {TRANSFER_TYPE_DESCRIPTIONS[draft.type]}
                  </span>
                </span>
              </ReviewRow>
              <ReviewRow label="Description">
                <span className="max-w-[16rem] break-words">
                  {draft.description || "—"}
                </span>
              </ReviewRow>
              <ReviewRow label="Transfer fee (fictional)">
                <span className="tabular-nums">{formatLKR(fee)}</span>
              </ReviewRow>
              <ReviewRow label="Total debit" strong>
                <span className="text-base tabular-nums">
                  {formatLKR(totalDebit)}
                </span>
              </ReviewRow>
            </dl>
          )}
        </CardContent>
      </Card>

      {confirmError && (
        <Alert variant="destructive">
          <AlertTitle>Transfer couldn&apos;t be completed</AlertTitle>
          <AlertDescription>{confirmError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          className="sm:flex-1"
          disabled={confirmMutation.isPending || accountsQuery.isPending}
          onClick={() => {
            setConfirmError(null);
            confirmMutation.mutate(draft);
          }}
        >
          {confirmMutation.isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Transferring…
            </>
          ) : (
            <>
              Confirm &amp; transfer
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="lg"
          disabled={confirmMutation.isPending}
          onClick={() => {
            clearTransferDraft();
            navigate("/transfers");
          }}
        >
          Cancel
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {confirmMutation.isPending
          ? "Processing the simulated transfer — please wait."
          : "Confirming records a demo transfer only. Never represents a real payment."}
      </p>
    </div>
  );
}
