import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCompactLKR, formatLKR } from "@/lib/format";
import type { TrendPoint } from "@/lib/analytics";

interface TooltipRow {
  name?: string;
  value?: number;
  color?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipRow[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-md">
      <p className="mb-1.5 text-xs font-semibold text-foreground">{label}</p>
      {payload.map((row) => (
        <p
          key={row.name}
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: row.color }}
            aria-hidden="true"
          />
          {row.name}
          <span className="ml-auto font-medium tabular-nums text-foreground">
            {formatLKR(row.value ?? 0)}
          </span>
        </p>
      ))}
    </div>
  );
}

interface TrendChartProps {
  points: TrendPoint[];
  /** e.g. "Jul 2026 – Dec 2026" */
  rangeLabel: string;
}

/**
 * Monthly income vs expenses line chart (Recharts).
 * Responsive + accessible: role="img" label and a screen-reader data table.
 */
export function TrendChart({ points, rangeLabel }: TrendChartProps) {
  const label = `Line chart of monthly income and expenses, ${rangeLabel}`;

  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Income vs expenses trend</CardTitle>
          <CardDescription>{rangeLabel} · simulated</CardDescription>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm bg-brand-500"
              aria-hidden="true"
            />
            Income
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm bg-navy-900"
              aria-hidden="true"
            />
            Expenses
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="h-72 w-full" role="img" aria-label={label}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                tickFormatter={formatCompactLKR}
                width={44}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#3B82F6"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#3B82F6" }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#14213D"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#14213D" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Screen-reader data table */}
        <table className="sr-only">
          <caption>Monthly income and expenses ({rangeLabel})</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Income</th>
              <th scope="col">Expenses</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.label}</th>
                <td>{formatLKR(point.income)}</td>
                <td>{formatLKR(point.expenses)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
