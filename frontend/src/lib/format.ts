/** Small formatting helpers shared across screens (fictional LKR data). */

const amountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "LKR 1,250,000.00" */
export function formatLKR(amount: number): string {
  return `LKR ${amountFormatter.format(amount)}`;
}

/** "+LKR 185,000.00" / "−LKR 8,450.00" */
export function formatSignedLKR(
  amount: number,
  direction: "credit" | "debit",
): string {
  const sign = direction === "credit" ? "+" : "−";
  return `${sign}${formatLKR(amount)}`;
}

/** "15 Dec 2026" — parsed as local midnight to avoid timezone drift. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Compact chart axis labels: 150000 → "150k". */
export function formatCompactLKR(value: number): string {
  if (Math.abs(value) >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

/** "18 Dec 2026, 07:21" */
export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
