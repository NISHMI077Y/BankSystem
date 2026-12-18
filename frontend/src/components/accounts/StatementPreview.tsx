import { useEffect, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { formatDate, formatLKR } from "@/lib/format";
import { generateStatementCsv } from "@/lib/statement-csv";
import type { AccountTransaction, Statement } from "@/types/accounts.types";
import type { BankAccount } from "@/types/dashboard.types";

interface StatementPreviewProps {
  account: BankAccount;
  statement: Statement;
  /** Posted (non-failed) entries for this account, newest first. */
  entries: AccountTransaction[];
}

/**
 * Statement document preview with a clearly labelled mock download:
 * the CSV is generated locally in the browser from simulated data.
 */
export function StatementPreview({
  account,
  statement,
  entries,
}: StatementPreviewProps) {
  const [downloaded, setDownloaded] = useState(false);

  const monthEntries = entries
    .filter(
      (entry) =>
        entry.date.startsWith(statement.month) && entry.status !== "failed",
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const canDownload = statement.status === "available";

  // Reset the confirmation whenever another statement is selected.
  useEffect(() => {
    setDownloaded(false);
  }, [statement.id]);

  function handleDownload() {
    if (!canDownload) return;

    const csv = generateStatementCsv(account, statement, monthEntries);
    const filename = `nexus-statement-${account.id}-${statement.month}.csv`;

    if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } else {
      const anchor = document.createElement("a");
      anchor.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    }

    setDownloaded(true);
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-base">Statement preview</CardTitle>
          <CardDescription>
            {statement.period} · {account.maskedNumber}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Sample</Badge>
          <Button
            size="sm"
            onClick={handleDownload}
            disabled={!canDownload}
            title={
              canDownload
                ? "Download a sample CSV generated locally"
                : "This statement is still being generated"
            }
          >
            <Download aria-hidden="true" />
            Download CSV
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!canDownload && (
          <p className="rounded-lg bg-warning/10 px-3.5 py-2.5 text-xs font-medium text-warning-foreground">
            This month&apos;s statement is still being generated — download
            becomes available once the period closes.
          </p>
        )}

        {downloaded && (
          <p
            role="status"
            className="flex items-center gap-1.5 text-xs font-medium text-success"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample CSV downloaded — check your downloads folder.
          </p>
        )}

        {/* Document preview */}
        <div className="rounded-lg border bg-background p-5 text-sm">
          <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
            <Logo markClassName="h-7 w-7" className="text-foreground" />
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Statement
              </p>
              <p className="text-sm font-semibold">{statement.period}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 py-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">Account</p>
              <p className="truncate font-medium">{account.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Number</p>
              <p className="font-medium tabular-nums">{account.maskedNumber}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Type</p>
              <p className="font-medium">{account.type}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Status</p>
              <p className="font-medium capitalize">{statement.status}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-y border-border py-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">Opening</p>
              <p className="font-semibold tabular-nums">
                {formatLKR(statement.openingBalance)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Credits</p>
              <p className="font-semibold tabular-nums text-success">
                {formatLKR(statement.totalCredits)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Debits</p>
              <p className="font-semibold tabular-nums">
                {formatLKR(statement.totalDebits)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Closing</p>
              <p className="font-semibold tabular-nums">
                {formatLKR(statement.closingBalance)}
              </p>
            </div>
          </div>

          <div className="pt-4">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Entries in this period ({statement.transactionCount})
            </p>
            {monthEntries.length > 0 ? (
              <ul className="space-y-1.5">
                {monthEntries.slice(0, 6).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="tabular-nums text-muted-foreground">
                      {formatDate(entry.date)}
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {entry.description}
                    </span>
                    <span
                      className={
                        entry.direction === "credit"
                          ? "font-semibold tabular-nums text-success"
                          : "font-medium tabular-nums"
                      }
                    >
                      {entry.direction === "credit" ? "+" : "−"}
                      {formatLKR(entry.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                No posted entries in this sample period.
              </p>
            )}
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Simulated statement generated locally by the NEXUS BANK demo
          frontend. Not a real bank document — all data is fictional.
        </p>
      </CardContent>
    </Card>
  );
}
