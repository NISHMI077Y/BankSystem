/**
 * Generates a downloadable CSV of simulated transactions.
 * Pure function — runs entirely in the browser, no backend involved.
 */

import { formatDate } from "@/lib/format";
import type { AccountTransaction } from "@/types/accounts.types";

/** Human-readable summary of the filters active at export time. */
export interface TransactionExportMeta {
  search: string;
  from: string;
  to: string;
  category: string;
  status: string;
  direction: string;
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function row(cells: string[]): string {
  return cells.map(escapeCsvCell).join(",");
}

/** Builds a transaction history CSV (clearly marked as simulated). */
export function generateTransactionCsv(
  transactions: AccountTransaction[],
  meta: TransactionExportMeta,
  accountNameById: Record<string, string>,
): string {
  const lines: string[] = [
    row([
      "NEXUS BANK — Transaction History (SIMULATED — not a real bank document)",
    ]),
    row(["Exported", formatDate(new Date().toISOString().slice(0, 10))]),
    row(["Rows", String(transactions.length)]),
    row(["Search", meta.search || "—"]),
    row(["Date from", meta.from || "—"]),
    row(["Date to", meta.to || "—"]),
    row(["Category", meta.category]),
    row(["Status", meta.status]),
    row(["Direction", meta.direction]),
    row([]),
    row([
      "Reference",
      "Date",
      "Description",
      "Account",
      "Category",
      "Direction",
      "Amount (LKR)",
      "Status",
    ]),
  ];

  for (const tx of transactions) {
    lines.push(
      row([
        tx.id,
        formatDate(tx.date),
        tx.description,
        accountNameById[tx.accountId] ?? tx.accountId,
        tx.category,
        tx.direction === "credit" ? "Credit" : "Debit",
        (tx.direction === "credit" ? "" : "-") + tx.amount.toFixed(2),
        tx.status,
      ]),
    );
  }

  return lines.join("\n");
}
