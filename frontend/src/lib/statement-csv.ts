/**
 * Generates a downloadable CSV statement from simulated data.
 * Pure function — runs entirely in the browser, no backend involved.
 */

import { formatDate, formatLKR } from "@/lib/format";
import type { AccountTransaction, Statement } from "@/types/accounts.types";
import type { BankAccount } from "@/types/dashboard.types";

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function row(cells: string[]): string {
  return cells.map(escapeCsvCell).join(",");
}

/** Builds a sample monthly statement CSV (clearly marked as simulated). */
export function generateStatementCsv(
  account: BankAccount,
  statement: Statement,
  entries: AccountTransaction[],
): string {
  const lines: string[] = [
    row(["NEXUS BANK — Sample Statement (SIMULATED — not a real bank document)"]),
    row(["Account name", account.name]),
    row(["Account number", account.maskedNumber]),
    row(["Account type", account.type]),
    row(["Statement period", statement.period]),
    row(["Status", statement.status]),
    row([]),
    row(["Opening balance", formatLKR(statement.openingBalance)]),
    row(["Total credits", formatLKR(statement.totalCredits)]),
    row(["Total debits", formatLKR(statement.totalDebits)]),
    row(["Closing balance", formatLKR(statement.closingBalance)]),
    row([]),
    row([
      "Date",
      "Description",
      "Category",
      "Direction",
      "Amount (LKR)",
      "Status",
    ]),
  ];

  for (const entry of entries) {
    lines.push(
      row([
        formatDate(entry.date),
        entry.description,
        entry.category,
        entry.direction === "credit" ? "Credit" : "Debit",
        (entry.direction === "credit" ? "" : "-") + entry.amount.toFixed(2),
        entry.status,
      ]),
    );
  }

  lines.push("");
  lines.push(
    "Generated locally by the NEXUS BANK demo frontend. All data is fictional.",
  );

  return lines.join("\n");
}
