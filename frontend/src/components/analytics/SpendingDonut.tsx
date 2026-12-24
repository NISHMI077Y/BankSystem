import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatLKR } from "@/lib/format";
import type { CategoryTotal } from "@/lib/analytics";

/** Slice colors mapped to the fixed category order (design-system palette). */
const SLICE_COLORS: Record<string, string> = {
  Housing: "#14213D",
  Food: "#3B82F6",
  Shopping: "#10B981",
  Transport: "#F59E0B",
  Utilities: "#EF4444",
  Entertainment: "#526890",
  Healthcare: "#93C5FD",
  Other: "#64748B",
};

function colorFor(category: string): string {
  return SLICE_COLORS[category] ?? "#64748B";
}

interface SpendingDonutProps {
  totals: CategoryTotal[];
  rangeLabel: string;
}

/**
 * Interactive spending donut (Recharts) with hover tooltips, a value legend
 * and a screen-reader data table.
 */
export function SpendingDonut({ totals, rangeLabel }: SpendingDonutProps) {
  const label = `Donut chart of spending by category, ${rangeLabel}`;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">Spending by category</CardTitle>
        <CardDescription>{rangeLabel} · simulated</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="mx-auto h-56 w-full max-w-xs"
          role="img"
          aria-label={label}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                formatter={(value, name) => [
                  formatLKR(Number(value ?? 0)),
                  String(name),
                ]}
              />
              <Pie
                data={totals}
                dataKey="amount"
                nameKey="category"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
              >
                {totals.map((entry) => (
                  <Cell
                    key={entry.category}
                    fill={colorFor(entry.category)}
                    stroke="#FFFFFF"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Value legend */}
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {totals.map((entry) => (
            <li
              key={entry.category}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: colorFor(entry.category) }}
                aria-hidden="true"
              />
              <span className="text-muted-foreground">{entry.category}</span>
              <span className="ml-auto font-medium tabular-nums">
                {entry.percent}%
              </span>
            </li>
          ))}
        </ul>

        {/* Screen-reader data table */}
        <table className="sr-only">
          <caption>Spending by category ({rangeLabel})</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Amount</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {totals.map((entry) => (
              <tr key={entry.category}>
                <th scope="row">{entry.category}</th>
                <td>{formatLKR(entry.amount)}</td>
                <td>{entry.percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
