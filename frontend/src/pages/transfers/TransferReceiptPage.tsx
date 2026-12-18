import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Home } from "lucide-react";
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
import { Logo } from "@/components/logo";
import { Separator } from "@/components/ui/separator";
import { formatDateTime, formatLKR } from "@/lib/format";
import { getTransferRecord } from "@/services/transfer.service";
import { TRANSFER_TYPE_DESCRIPTIONS, TRANSFER_TYPE_LABELS } from "@/mocks/transfers.mock";

function ReceiptLine({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          emphasis
            ? "text-right font-semibold tabular-nums"
            : "text-right font-medium tabular-nums"
        }
      >
        {value}
      </span>
    </div>
  );
}

/** Transfer Receipt — /transfers/receipt/:transferId */
export default function TransferReceiptPage() {
  const { transferId = "" } = useParams();
  const record = getTransferRecord(transferId);

  if (!record) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Transfer Receipt
        </h1>
        <div className="rounded-xl border bg-card shadow-xs">
          <EmptyState
            icon={FileText}
            title="Receipt not found"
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to={`/transfers/success/${record.transferId}`}>
            <ArrowLeft aria-hidden="true" />
            Back to transfer status
          </Link>
        </Button>
        <Badge variant="navy">Simulated</Badge>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Transfer Receipt
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Generated locally from simulated data.
        </p>
      </div>

      <SimulatedNotice />

      {/* Receipt document */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Logo markClassName="h-6 w-6" className="text-foreground" />
            </CardTitle>
            <CardDescription className="mt-1.5">
              Transfer receipt · {record.transferId}
            </CardDescription>
          </div>
          <Badge
            variant={record.status === "completed" ? "success" : "warning"}
          >
            {record.status === "completed" ? "Completed" : record.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-background p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">NEXUS BANK</p>
                <p className="text-xs text-muted-foreground">
                  Smart Digital Banking (demo)
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Receipt
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {record.transferId}
                </p>
              </div>
            </div>

            <Separator className="my-4" />

            <ReceiptLine
              label="Date & time"
              value={formatDateTime(new Date(record.createdAt))}
            />
            <ReceiptLine
              label="Status"
              value={`${record.status.toUpperCase()} (SIMULATED)`}
            />
            <ReceiptLine
              label="Transfer type"
              value={`${TRANSFER_TYPE_LABELS[record.type]} · ${TRANSFER_TYPE_DESCRIPTIONS[record.type]}`}
            />

            <Separator className="my-3" />

            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              From
            </p>
            <ReceiptLine label="Account" value={record.source.name} />
            <ReceiptLine
              label="Number"
              value={record.source.maskedNumber}
            />

            <p className="mb-1 mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              To
            </p>
            <ReceiptLine label="Beneficiary" value={record.destination.name} />
            <ReceiptLine
              label="Institution"
              value={`${record.destination.bankName} · ${record.destination.maskedAccount}`}
            />

            <Separator className="my-3" />

            <ReceiptLine label="Amount" value={formatLKR(record.amount)} />
            <ReceiptLine
              label="Transfer fee"
              value={formatLKR(record.fee)}
            />
            <ReceiptLine
              label="Total debit"
              value={formatLKR(record.totalDebit)}
              emphasis
            />
            <ReceiptLine
              label="Projected balance after"
              value={formatLKR(record.source.balanceAfter)}
            />
            <ReceiptLine
              label="Description"
              value={record.description || "—"}
            />
          </div>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            This receipt was generated locally by the NEXUS BANK demo
            frontend. It is not a real bank document — no funds were moved and
            all data is fictional.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <ReceiptDownloadButton record={record} variant="outline" />
            <Button asChild variant="outline" size="lg">
              <Link to="/dashboard">
                <Home aria-hidden="true" />
                Return to dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
