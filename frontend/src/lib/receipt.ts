/** Generates a plain-text receipt for a SIMULATED transfer. */

import { formatDateTime, formatLKR } from "@/lib/format";
import type { TransferRecord } from "@/types/transfer.types";

/** Builds the downloadable receipt text (clearly marked as simulated). */
export function generateReceiptText(record: TransferRecord): string {
  const width = 46;
  const line = "-".repeat(width);

  return [
    "NEXUS BANK",
    "TRANSFER RECEIPT (SIMULATED — NOT A REAL BANK DOCUMENT)",
    line,
    `Reference     : ${record.transferId}`,
    `Status        : ${record.status.toUpperCase()} (simulated)`,
    `Date & time   : ${formatDateTime(new Date(record.createdAt))}`,
    line,
    `From account  : ${record.source.name}`,
    `              : ${record.source.maskedNumber}`,
    `To beneficiary: ${record.destination.name}`,
    `              : ${record.destination.bankName} ${record.destination.maskedAccount}`,
    line,
    `Amount        : ${formatLKR(record.amount)}`,
    `Transfer fee  : ${formatLKR(record.fee)}`,
    `Total debit   : ${formatLKR(record.totalDebit)}`,
    `Balance after : ${formatLKR(record.source.balanceAfter)} (projected)`,
    line,
    `Type          : ${record.type}`,
    `Description   : ${record.description || "—"}`,
    line,
    "This receipt was generated locally by the NEXUS BANK demo frontend.",
    "No real funds were moved. All data is fictional.",
    "",
  ].join("\n");
}
