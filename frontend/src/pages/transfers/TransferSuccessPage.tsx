import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileText, Home } from "lucide-react";
import { ReceiptDownloadButton } from "@/components/transfers/ReceiptDownloadButton";
import { SimulatedNotice } from "@/components/transfers/SimulatedNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { formatDateTime, formatLKR } from "@/lib/format";
import { getTransferRecord } from "@/services/transfer.service";
import { TRANSFER_TYPE_LABELS } from "@/mocks/transfers.mock";

function SummaryRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

/** Transfer Confirmation — /transfers/success/:transferId */
export default function TransferSuccessPage() {
  const { transferId = "" } = useParams();
  const record = getTransferRecord(transferId);

  if (!record) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Transfer Confirmation
        </h1>
        <div className="rounded-xl border bg-card shadow-xs">
          <EmptyState
            icon={FileText}
            title="Transfer not found"
            description="This simulated transfer reference doesn't exist in the current session."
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

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          Transfer Confirmation
        </h1>
        <Badge variant="navy">Simulated</Badge>
      </div>

      {/* Success hero */}
      <Card className="border-success/40 bg-success/5">
        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success"
            aria-hidden="true"
          >
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <div>
            <p className="text-lg font-semibold">Transfer successful</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The simulated transfer completed — no real funds were moved.
            </p>
          </div>
          <p className="rounded-md border border-success/30 bg-card px-3 py-1.5 text-sm font-semibold tabular-nums">
            {record.transferId}
          </p>
        </CardContent>
      </Card>

      <SimulatedNotice />

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transfer summary</CardTitle>
          <CardDescription>Recorded in this demo session</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-border">
            <SummaryRow label="Transaction reference">
              <span className="tabular-nums">{record.transferId}</span>
            </SummaryRow>
            <SummaryRow label="Amount">
              <span className="tabular-nums">
                {formatLKR(record.amount)}
              </span>
            </SummaryRow>
            <SummaryRow label="Transfer fee">
              <span className="tabular-nums">{formatLKR(record.fee)}</span>
            </SummaryRow>
            <SummaryRow label="Total debit">
              <span className="tabular-nums">
                {formatLKR(record.totalDebit)}
              </span>
            </SummaryRow>
            <SummaryRow label="From">
              <span>
                {record.source.name}
                <span className="block text-xs font-normal text-muted-foreground tabular-nums">
                  {record.source.maskedNumber}
                </span>
              </span>
            </SummaryRow>
            <SummaryRow label="To">
              <span>
                {record.destination.name}
                <span className="block text-xs font-normal text-muted-foreground">
                  {record.destination.bankName} ·{" "}
                  {record.destination.maskedAccount}
                </span>
              </span>
            </SummaryRow>
            <SummaryRow label="Date & time">
              <span className="tabular-nums">
                {formatDateTime(new Date(record.createdAt))}
              </span>
            </SummaryRow>
            <SummaryRow label="Type">
              <span>{TRANSFER_TYPE_LABELS[record.type]}</span>
            </SummaryRow>
            {record.description && (
              <SummaryRow label="Description">
                <span className="max-w-[16rem] break-words">
                  {record.description}
                </span>
              </SummaryRow>
            )}
          </dl>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <ReceiptDownloadButton record={record} />
        <Button asChild variant="outline" size="lg">
          <Link to={`/transfers/receipt/${record.transferId}`}>
            <FileText aria-hidden="true" />
            View full receipt
          </Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link to="/dashboard">
            <Home aria-hidden="true" />
            Return to dashboard
          </Link>
        </Button>
      </div>

      <Button asChild variant="link" className="px-0">
        <Link to="/transfers">
          Make another transfer
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
